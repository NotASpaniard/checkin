"""
Nx Witness API Client
"""

import httpx
from typing import Optional, Dict, Any
from datetime import datetime
import logging

from app.config import settings

logger = logging.getLogger(__name__)

class NxWitnessClient:
    """Client for Nx Witness VMS API"""
    
    def __init__(self):
        self.base_url = settings.NX_BASE_URL
        self.username = settings.NX_USERNAME
        self.password = settings.NX_PASSWORD
        self.timeout = 30.0
    
    async def create_bookmark(
        self,
        camera_id: str,
        timestamp: datetime,
        description: str
    ) -> Optional[str]:
        """Create video bookmark in Nx Witness"""
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/createBookmark",
                    auth=(self.username, self.password),
                    json={
                        "camera_id": camera_id,
                        "timestamp": timestamp.isoformat(),
                        "description": description
                    }
                )
                response.raise_for_status()
                data = response.json()
                return data.get('bookmark_id')
        
        except Exception as e:
            logger.error(f"Error creating Nx bookmark: {e}")
            return None
    
    async def get_video_url(
        self,
        camera_id: str,
        timestamp: datetime,
        duration: int = 30
    ) -> Optional[str]:
        """Get video playback URL"""
        try:
            # Build video URL (example format, adjust based on Nx version)
            video_url = (
                f"{self.base_url}/media/{camera_id}"
                f"?pos={timestamp.isoformat()}"
                f"&duration={duration}"
            )
            return video_url
        
        except Exception as e:
            logger.error(f"Error getting video URL: {e}")
            return None

nx_client = NxWitnessClient()
