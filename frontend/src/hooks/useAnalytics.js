import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { analyticsAPI } from '../services/api';

const useAnalytics = () => {
    const location = useLocation();

    useEffect(() => {
        const logNavigation = async () => {
            try {
                await analyticsAPI.log(location.pathname + location.search);
            } catch (err) {
                console.error('Failed to log navigation:', err);
            }
        };

        logNavigation();
    }, [location]);
};

export default useAnalytics;
