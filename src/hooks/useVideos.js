import { useState, useEffect, useCallback } from 'react';

export default function useVideos() {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchVideos = useCallback(async () => {
        setLoading(true);
        setError(null);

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
        fetchVideos()
    }, [fetchVideos])

    return {
        videos,
        loading,
        error,
        refreshVideos: fetchVideos,
    }
}

    // useEffect(() => {
    //     async function fetchVideos() {
    //         try {
    //             const response = await fetch('/api/videos');

    //             if (!response.ok) throw new Error("Failed to fetch videos");

    //             const data = await response.json();
    //             setVideos(data);
    //         } catch (err) {
    //             setError(err.message);
    //         } finally {
    //             setLoading(false);
    //         }
    //     }

    //     fetchVideos();
    // }, []);

    // return { videos, loading, error };
// }