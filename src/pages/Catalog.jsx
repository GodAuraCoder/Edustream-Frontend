import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import CourseCard from '../components/CourseCard';
import { Search, Filter } from 'lucide-react';

const Catalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await API.get('/courses/all');
        // We use res.data.data because our controller wraps the array in a 'data' object
        setCourses(res.data.data); 
      } catch (err) {
        console.error("Error fetching catalog:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading EduStream Catalog...</div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: 'white', padding: '40px' }}>
      <header style={{ maxWidth: '1200px', margin: '0 auto 60px' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '20px' }}>Explore Courses</h1>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={20} />
            <input type="text" placeholder="Search by title..." style={{ width: '100%', padding: '16px 16px 16px 50px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', color: 'white' }} />
          </div>
          <button style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={20} /> Filters
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '32px' }}>
        {courses.map(course => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
};

export default Catalog;