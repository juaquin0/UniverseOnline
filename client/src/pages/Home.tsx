import { useEffect } from "react";
import { useLocation } from "wouter";

const Home = () => {
  const [_, navigate] = useLocation();

  useEffect(() => {
    // Redirect to ask question page
    navigate("/ask");
  }, [navigate]);

  return null;
};

export default Home;
