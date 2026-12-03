from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, Field


class TransactionPayload(BaseModel):
    transaction_id: Optional[str] = None

    transaction_date: date

    transaction_type: Literal[
        "income",
        "expense"
    ]

    amount: float = Field(gt=0)

    category: str = "other"

    source: Optional[str] = None

    description: Optional[str] = None


class HistoryTransaction(BaseModel):

    transaction_date: date

    transaction_type: Literal[
        "income",
        "expense"
    ]

    amount: float = Field(gt=0)

    category: str = "other"

    source: Optional[str] = None

    evidence_transaction_id: Optional[str] = None


class ReconciliationPayload(BaseModel):

    opening_balance: float

    total_income: float = Field(ge=0)

    total_expense: float = Field(ge=0)

    reported_ending_balance: float