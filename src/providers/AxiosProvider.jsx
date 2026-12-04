import { useAuth } from "@clerk/react";
import { useEffect } from "react";
import axiosInstance from "@/lib/axios";

const AxiosProvider = ({ children }) => {
  const { getToken } = useAuth();

  useEffect(() => {
    const interceptor = axiosInstance.interceptors.request.use(
      async (config) => {
        if (config.headers.has("Authorization")) return config;

        const token = await getToken();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
    );

    return () => {
      axiosInstance.interceptors.request.eject(interceptor);
    };
  }, [getToken]);

  return children;
};

export default AxiosProvider;
