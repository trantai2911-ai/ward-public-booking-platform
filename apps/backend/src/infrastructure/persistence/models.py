from datetime import datetime, date, time
from sqlalchemy import String, Integer, BigInteger, Numeric, Date, Time, DateTime, Text, Boolean, MetaData
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

metadata = MetaData()

class Base(DeclarativeBase):
    metadata = metadata

class TenantModel(Base):
    __tablename__ = "tenants"
    __table_args__ = {"schema": "master"}

    tenant_id: Mapped[str] = mapped_column(String(32), primary_key=True)
    tenant_name: Mapped[str] = mapped_column(String(255), nullable=False)
    province_code: Mapped[str] = mapped_column(String(10), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="ACTIVE")

class AppointmentModel(Base):
    __tablename__ = "appointments"
    __table_args__ = {"schema": "transact"}

    appointment_id: Mapped[str] = mapped_column(String(36), primary_key=True)
    tenant_id: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    citizen_cccd: Mapped[str] = mapped_column(String(12), nullable=False, index=True)
    citizen_name: Mapped[str] = mapped_column(String(255), nullable=False)
    procedure_id: Mapped[str] = mapped_column(String(36), nullable=False)
    procedure_name: Mapped[str] = mapped_column(String(255), nullable=False)
    procedure_code: Mapped[str] = mapped_column(String(32), nullable=False)
    slot_id: Mapped[str] = mapped_column(String(36), nullable=False)
    ticket_code: Mapped[str] = mapped_column(String(32), nullable=False, unique=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="BOOKED")
    qr_signed_jws: Mapped[str] = mapped_column(Text, nullable=False)
    version: Mapped[int] = mapped_column(BigInteger, nullable=False, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

class OutboxEventModel(Base):
    __tablename__ = "outbox_events"
    __table_args__ = {"schema": "audit"}

    event_id: Mapped[str] = mapped_column(String(36), primary_key=True)
    tenant_id: Mapped[str] = mapped_column(String(32), nullable=False)
    aggregate_type: Mapped[str] = mapped_column(String(50), nullable=False)
    aggregate_id: Mapped[str] = mapped_column(String(36), nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)
    payload_json: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    processed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
