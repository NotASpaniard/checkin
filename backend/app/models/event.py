"""
Event Models
File: backend/app/models/event.py
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class EventStatus(str, Enum):
    UPCOMING = "upcoming"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class EventCreate(BaseModel):
    event_name: str = Field(..., min_length=1, max_length=255)
    event_code: str = Field(..., min_length=1, max_length=50)
    description: Optional[str] = None
    location: Optional[str] = None
    start_date: datetime
    end_date: datetime
    max_capacity: Optional[int] = Field(None, gt=0)
    camera_ids: Optional[List[int]] = None
    status: Optional[EventStatus] = EventStatus.UPCOMING
    created_by: Optional[str] = None
    nx_recording_enabled: Optional[bool] = True

class EventUpdate(BaseModel):
    event_name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    location: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[EventStatus] = None
    max_capacity: Optional[int] = Field(None, gt=0)
    camera_ids: Optional[List[int]] = None
    nx_recording_enabled: Optional[bool] = None

class EventResponse(BaseModel):
    event_id: int
    event_name: str
    event_code: str
    description: Optional[str]
    location: Optional[str]
    start_date: datetime
    end_date: datetime
    status: str
    max_capacity: Optional[int]
    current_registered: int
    current_checkedin: int
    checkin_rate: Optional[float]
    unique_attendees: Optional[int]
    total_checkin_records: Optional[int]
    created_date: datetime
    camera_ids: Optional[List[int]]
    
    class Config:
        from_attributes = True