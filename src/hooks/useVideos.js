import { useState, useEffect, useCallback } from 'react';

export default function useVideos() {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchVideos = useCallback(async () => {
        try {
            const response = await fetch('/api/videos');

            if (!response.ok) {
                throw new Error('Failed to fetch videos');
            }

            const data = await response.json();

            setVideos(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchVideos();
    }, [fetchVideos]);

    function refreshVideos() {
        setLoading(true);
        setError(null);
        return fetchVideos();
    }

    return {
        videos,
        loading,
        error,
        refreshVideos
    };
}