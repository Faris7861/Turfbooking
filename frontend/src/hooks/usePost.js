import { useState } from "react";
import axios from "axios";

const usePost = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = async (body = {}, method = "post", customUrl = null) => {
    setLoading(true);
    setError(null);

    try {
      const res = await axios({
        method,
        url: customUrl || url,
        data: body,
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      setData(res.data);
      setLoading(false);
      return res.data;
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        err.message ||
        "Something went wrong";
      setError(message);
      setLoading(false);
      return null;
    }
  };

  return { data, loading, error, setError, execute };
};

export default usePost;
