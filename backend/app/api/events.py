"""
Events API Routes
File: backend/app/api/events.py
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import date

from app.models.event import EventCreate, EventUpdate, EventResponse
from app.database import db
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("", response_model=List[EventResponse])
async def get_events(
    status: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    limit: int = Query(100, le=500)
):
    """Lấy danh sách sự kiện"""
    try:
        query = "SELECT * FROM vw_event_dashboard WHERE 1=1"
        params = []
        
        if status:
            query += f" AND status = ${len(params) + 1}"
            params.append(status)
        
        if start_date:
            query += f" AND start_date >= ${len(params) + 1}"
            params.append(start_date)
        
        if end_date:
            query += f" AND end_date <= ${len(params) + 1}"
            params.append(end_date)
        
        query += f" ORDER BY start_date DESC LIMIT ${len(params) + 1}"
        params.append(limit)
        
        rows = await db.fetch_all(query, *params)
        return [dict(row) for row in rows]
    
    except Exception as e:
        logger.error(f"Error getting events: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{event_id}", response_model=EventResponse)
async def get_event(event_id: int):
    """Lấy thông tin chi tiết sự kiện"""
    try:
        row = await db.fetch_one(
            "SELECT * FROM vw_event_dashboard WHERE event_id = $1",
            event_id
        )
        
        if not row:
            raise HTTPException(status_code=404, detail="Event not found")
        
        return dict(row)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting event {event_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("", response_model=EventResponse)
async def create_event(event: EventCreate):
    """Tạo sự kiện mới"""
    try:
        row = await db.fetch_one("""
            INSERT INTO events (
                event_name, event_code, description, location, 
                start_date, end_date, max_capacity, camera_ids,
                status, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        """, 
            event.event_name,
            event.event_code,
            event.description,
            event.location,
            event.start_date,
            event.end_date,
            event.max_capacity,
            event.camera_ids,
            event.status or 'upcoming',
            event.created_by
        )
        
        return dict(row)
    
    except Exception as e:
        logger.error(f"Error creating event: {e}")
        if "unique constraint" in str(e).lower():
            raise HTTPException(status_code=400, detail="Event code already exists")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{event_id}", response_model=EventResponse)
async def update_event(event_id: int, event: EventUpdate):
    """Cập nhật thông tin sự kiện"""
    try:
        # Build dynamic update query
        update_fields = []
        params = []
        param_count = 1
        
        for field, value in event.dict(exclude_unset=True).items():
            if value is not None:
                update_fields.append(f"{field} = ${param_count}")
                params.append(value)
                param_count += 1
        
        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        params.append(event_id)
        query = f"""
            UPDATE events 
            SET {', '.join(update_fields)}
            WHERE event_id = ${param_count}
            RETURNING *
        """
        
        row = await db.fetch_one(query, *params)
        
        if not row:
            raise HTTPException(status_code=404, detail="Event not found")
        
        return dict(row)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating event {event_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{event_id}")
async def delete_event(event_id: int):
    """Xóa sự kiện (soft delete)"""
    try:
        result = await db.execute(
            "UPDATE events SET is_deleted = TRUE WHERE event_id = $1",
            event_id
        )
        
        if result == "UPDATE 0":
            raise HTTPException(status_code=404, detail="Event not found")
        
        return {"success": True, "message": "Event deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting event {event_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{event_id}/activate")
async def activate_event(event_id: int):
    """Kích hoạt sự kiện (chuyển status sang 'ongoing')"""
    try:
        row = await db.fetch_one("""
            UPDATE events 
            SET status = 'ongoing'
            WHERE event_id = $1
            RETURNING *
        """, event_id)
        
        if not row:
            raise HTTPException(status_code=404, detail="Event not found")
        
        return {"success": True, "event": dict(row)}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error activating event {event_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{event_id}/complete")
async def complete_event(event_id: int):
    """Kết thúc sự kiện (chuyển status sang 'completed')"""
    try:
        row = await db.fetch_one("""
            UPDATE events 
            SET status = 'completed'
            WHERE event_id = $1
            RETURNING *
        """, event_id)
        
        if not row:
            raise HTTPException(status_code=404, detail="Event not found")
        
        return {"success": True, "event": dict(row)}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing event {event_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

rmdir /s "%LOCALAPPDATA%\Programs\Python\Python311\lib\site-packages\pylance"