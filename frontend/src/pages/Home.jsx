import React, { useState, useEffect } from "react";
import { articles, jobs, companies, categories as categoriesApi, reviews as reviewsApi } from "../services/api";
import CareerTips from "../components/home/CareerTips";
import CategoryExplorer from "../components/home/CategoryExplorer";
import FeaturedJobs from "../components/home/FeaturedJobs";
import GoodReviews from "../components/home/GoodReviews";
import Hero from "../components/home/Hero";
import LatestJobs from "../components/home/LatestJobs";
import TopCompanies from "../components/home/TopCompanies";
import { useSavedJobs } from "../hooks/useSavedJobs";
import { categoryView } from "../lib/categories";
import ErrorState from "../components/common/ErrorState";

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [latestJobs, setLatestJobs] = useState([]);
  const [featuredCompanies, setFeaturedCompanies] = useState([]);
  const [goodReviews, setGoodReviews] = useState([]);
  const [tips, setTips] = useState([]);
  const [stats, setStats] = useState({});
  const [categoryList, setCategoryList] = useState(null); // null while loading
  const [loading, setLoading] = useState(true);
  const saved = useSavedJobs();
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHomeData();
    fetchCategories();
    // The page is complete without them
    reviewsApi
      .getFeatured()
      .then((res) => setGoodReviews(res.data.data))
      .catch(() => {});
    articles
      .getAll({ per_page: 3 })
      .then((res) => setTips(res.data.data.data))
      .catch(() => {});
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [featuredRes, latestRes, companiesRes, statsRes] = await Promise.all([
        jobs.getFeatured().catch(() => ({ data: { data: [] } })),
        jobs.getAll({ per_page: 40 }).catch(() => ({ data: { data: { data: [] } } })),
        companies.getFeatured().catch(() => ({ data: { data: [] } })),
        jobs.getStats().catch(() => ({ data: { data: {} } })),
      ]);

      setFeaturedJobs(featuredRes?.data?.data || []);
      setLatestJobs(latestRes?.data?.data?.data || []);
      setFeaturedCompanies(companiesRes?.data?.data || []);
      setStats(statsRes?.data?.data || {});
    } catch (err) {
      console.error("Error fetching home data:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យទំព័រដើម។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getAll();
      const list = response?.data?.data;
      setCategoryList(Array.isArray(list) ? list : []);
    } catch (error) {
      console.warn("Could not load categories:", error);
      setCategoryList([]);
    }
  };

  if (error) {
    return <ErrorState message={error} onRetry={fetchHomeData} />;
  }

  const categories = (categoryList || []).map(categoryView);
  // Featured jobs have their own section
  const recentJobs = latestJobs.filter((job) => !featuredJobs.some(({ id }) => id === job.id));

  return (
    <div className="min-h-screen text-slate-800">
      <Hero latest={latestJobs.slice(0, 10)} companies={featuredCompanies} stats={stats} categories={categories} loading={loading} />

      <CategoryExplorer categories={categories} loading={categoryList === null} />

      <FeaturedJobs jobs={featuredJobs} saved={saved} loading={loading} />

      <LatestJobs jobs={recentJobs} saved={saved} loading={loading} />

      <TopCompanies companies={featuredCompanies} loading={loading} />

      <GoodReviews reviews={goodReviews} />

      <CareerTips articles={tips} />
    </div>
  );
};

export default Home;