"""
PyTorch Temporal Fusion Transformer (TFT) Model Architecture.
Supports static embeddings (store_id, sku_id), dynamic observed covariates, dynamic future covariates,
variable selection networks (VSN), gated residual networks (GRN), multi-head attention, and multi-quantile loss output.
"""

import math
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import List, Dict, Tuple, Optional

class GatedLinearUnit(nn.Module):
    """Gated Linear Unit (GLU) for gating activation flows."""
    def __init__(self, input_dim: int):
        super().__init__()
        self.fc = nn.Linear(input_dim, input_dim * 2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.fc(x)
        value, gate = out.chunk(2, dim=-1)
        return value * torch.sigmoid(gate)

class GatedResidualNetwork(nn.Module):
    """Gated Residual Network (GRN) with layer normalization and dropout."""
    def __init__(self, input_dim: int, hidden_dim: int, output_dim: int, dropout: float = 0.1, context_dim: Optional[int] = None):
        super().__init__()
        self.input_dim = input_dim
        self.output_dim = output_dim
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.context_fc = nn.Linear(context_dim, hidden_dim, bias=False) if context_dim else None
        self.fc2 = nn.Linear(hidden_dim, output_dim)
        self.glu = GatedLinearUnit(output_dim)
        self.layernorm = nn.LayerNorm(output_dim)
        self.dropout = nn.Dropout(dropout)
        
        if input_dim != output_dim:
            self.residual_fc = nn.Linear(input_dim, output_dim)
        else:
            self.residual_fc = nn.Identity()

    def forward(self, x: torch.Tensor, context: Optional[torch.Tensor] = None) -> torch.Tensor:
        residual = self.residual_fc(x)
        h = self.fc1(x)
        if context is not None and self.context_fc is not None:
            h = h + self.context_fc(context)
        h = F.elu(h)
        h = self.dropout(self.fc2(h))
        gated = self.glu(h)
        return self.layernorm(residual + gated)

class VariableSelectionNetwork(nn.Module):
    """Variable Selection Network (VSN) for feature importance weighing."""
    def __init__(self, num_vars: int, input_dim: int, hidden_dim: int, dropout: float = 0.1, context_dim: Optional[int] = None):
        super().__init__()
        self.num_vars = num_vars
        self.hidden_dim = hidden_dim
        self.single_variable_grns = nn.ModuleList([
            GatedResidualNetwork(input_dim, hidden_dim, hidden_dim, dropout) for _ in range(num_vars)
        ])
        self.weight_grn = GatedResidualNetwork(num_vars * input_dim, hidden_dim, num_vars, dropout, context_dim)

    def forward(self, x_flattened: torch.Tensor, x_vars: List[torch.Tensor], context: Optional[torch.Tensor] = None) -> Tuple[torch.Tensor, torch.Tensor]:
        # x_flattened: [batch, time, num_vars * input_dim]
        weights = F.softmax(self.weight_grn(x_flattened, context), dim=-1) # [batch, time, num_vars]
        processed_vars = [self.single_variable_grns[i](x_vars[i]) for i in range(self.num_vars)] # list of [batch, time, hidden_dim]
        stacked_vars = torch.stack(processed_vars, dim=-1) # [batch, time, hidden_dim, num_vars]
        weighted_output = torch.sum(stacked_vars * weights.unsqueeze(-2), dim=-1) # [batch, time, hidden_dim]
        return weighted_output, weights

class QuantileLoss(nn.Module):
    """Multi-Quantile Pinball Loss function."""
    def __init__(self, quantiles: List[float] = [0.1, 0.5, 0.9]):
        super().__init__()
        self.quantiles = quantiles

    def forward(self, preds: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:
        # preds: [batch, horizon, num_quantiles]
        # targets: [batch, horizon]
        losses = []
        for i, q in enumerate(self.quantiles):
            err = targets - preds[..., i]
            loss = torch.max((q - 1.0) * err, q * err)
            losses.append(torch.mean(loss))
        return torch.sum(torch.stack(losses))

class TemporalFusionTransformer(nn.Module):
    """
    Temporal Fusion Transformer architecture for Multi-Horizon Sales Demand Forecasting.
    """
    def __init__(
        self,
        num_stores: int = 10,
        num_skus: int = 50,
        embedding_dim: int = 8,
        num_continuous_features: int = 20,
        hidden_dim: int = 32,
        lstm_layers: int = 1,
        num_heads: int = 2,
        dropout: float = 0.1,
        quantiles: List[float] = [0.1, 0.5, 0.9],
        forecast_horizon: int = 30
    ):
        super().__init__()
        self.hidden_dim = hidden_dim
        self.quantiles = quantiles
        self.forecast_horizon = forecast_horizon
        
        # Entity Embeddings
        self.store_embedding = nn.Embedding(num_stores + 1, embedding_dim)
        self.sku_embedding = nn.Embedding(num_skus + 1, embedding_dim)
        
        # Linear projection for continuous features
        self.continuous_projector = nn.Linear(num_continuous_features, hidden_dim)
        
        # Encoder / Decoder LSTM
        self.lstm_encoder = nn.LSTM(
            input_size=hidden_dim + 2 * embedding_dim,
            hidden_size=hidden_dim,
            num_layers=lstm_layers,
            batch_first=True,
            dropout=dropout if lstm_layers > 1 else 0.0
        )
        
        # Multi-Head Temporal Self-Attention
        self.attention = nn.MultiheadAttention(
            embed_dim=hidden_dim,
            num_heads=num_heads,
            dropout=dropout,
            batch_first=True
        )
        self.post_attn_grn = GatedResidualNetwork(hidden_dim, hidden_dim, hidden_dim, dropout)
        
        # Output Quantile Projection Head
        self.quantile_projection = nn.Linear(hidden_dim, len(quantiles))

    def forward(
        self,
        store_idx: torch.Tensor,      # [batch]
        sku_idx: torch.Tensor,        # [batch]
        x_continuous: torch.Tensor    # [batch, seq_len, num_continuous_features]
    ) -> torch.Tensor:
        batch_size, seq_len, _ = x_continuous.size()
        
        # Get static entity embeddings
        store_emb = self.store_embedding(store_idx).unsqueeze(1).repeat(1, seq_len, 1) # [batch, seq_len, emb_dim]
        sku_emb = self.sku_embedding(sku_idx).unsqueeze(1).repeat(1, seq_len, 1)      # [batch, seq_len, emb_dim]
        
        # Project continuous inputs
        cont_feat = F.elu(self.continuous_projector(x_continuous))                     # [batch, seq_len, hidden_dim]
        
        # Concatenate features
        combined_features = torch.cat([cont_feat, store_emb, sku_emb], dim=-1)         # [batch, seq_len, hidden_dim + 2*emb_dim]
        
        # LSTM Sequential Processing
        lstm_out, _ = self.lstm_encoder(combined_features)                            # [batch, seq_len, hidden_dim]
        
        # Temporal Self-Attention
        attn_out, _ = self.attention(lstm_out, lstm_out, lstm_out)                    # [batch, seq_len, hidden_dim]
        attn_out = self.post_attn_grn(attn_out + lstm_out)                            # Gated residual connection
        
        # Take prediction horizon steps (last forecast_horizon time steps)
        horizon_states = attn_out[:, -self.forecast_horizon:, :]                      # [batch, forecast_horizon, hidden_dim]
        
        # Project to quantile outputs
        quantile_preds = self.quantile_projection(horizon_states)                     # [batch, forecast_horizon, num_quantiles]
        quantile_preds = F.softplus(quantile_preds)                                   # Non-negative volume constraint
        return quantile_preds

if __name__ == "__main__":
    # Test forward pass with dummy tensor inputs
    model = TemporalFusionTransformer(num_stores=10, num_skus=50, num_continuous_features=15, hidden_dim=32, forecast_horizon=30)
    store_ids = torch.randint(0, 10, (4,))
    sku_ids = torch.randint(0, 50, (4,))
    x_cont = torch.randn(4, 90, 15) # 90 days sequence length
    
    preds = model(store_ids, sku_ids, x_cont)
    print(f"PyTorch TFT Model Output Shape: {preds.shape} (Batch=4, Horizon=30, Quantiles=3)")
