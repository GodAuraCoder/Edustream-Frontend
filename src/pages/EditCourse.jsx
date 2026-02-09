import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import API from '../api/axiosInstance';
import { Loader2, Save, Plus, Trash2 } from 'lucide-react';

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    thumbnail: '',
    modules: [{ title: 'Introduction', lessons: [{ title: '', videoUrl: '' }] }]
  });

  // --- LOGIC: HELPER FUNCTIONS ---

  // Function to add a new lesson to a specific module
  const addLesson = (moduleIndex) => {
    const newModules = [...formData.modules];
    newModules[moduleIndex].lessons.push({ title: '', videoUrl: '' });
    setFormData({ ...formData, modules: newModules });
  };

  // Function to handle changes in a specific lesson
  const handleLessonChange = (moduleIndex, lessonIndex, field, value) => {
    const newModules = [...formData.modules];
    newModules[moduleIndex].lessons[lessonIndex][field] = value;
    setFormData({ ...formData, modules: newModules });
  };

  // --- DATA FETCHING ---

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = await getToken();
        const res = await API.get(`/courses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // We use res.data.data because of your standardized backend wrapper
        setFormData(res.data.data);
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id, getToken]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = await getToken();
      await API.put(`/courses/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Course Updated successfully!");
      navigate('/instructor-dashboard');
    } catch (err) {
      console.error("Update failed:", err.message);
      alert("Update failed. Please check your connection.");
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-[#020617]">
      <Loader2 className="animate-spin text-indigo-500" size={40}/>
    </div>
  );

  return (
    <div className="p-10 bg-[#020617] min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-8">Edit Course: {formData.title}</h1>
      
      <form onSubmit={handleUpdate} className="max-w-4xl space-y-8">
        
        {/* Basic Course Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-400">Course Title</label>
            <input 
              className="w-full bg-[#111] border border-[#222] p-3 rounded-xl outline-none focus:border-indigo-500"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-400">Price ($)</label>
            <input 
              type="number"
              className="w-full bg-[#111] border border-[#222] p-3 rounded-xl outline-none focus:border-indigo-500"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
            />
          </div>
        </div>

        {/* --- DYNAMIC MODULES & LESSONS SECTION --- */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
            Course Content
          </h2>

          {formData.modules.map((module, mIdx) => (
            <div key={mIdx} className="p-6 bg-[#111] rounded-2xl border border-[#222] space-y-4">
              <div className="flex justify-between items-center">
                <input 
                  className="bg-transparent text-lg font-bold outline-none border-b border-gray-800 focus:border-indigo-500 pb-1"
                  value={module.title}
                  onChange={(e) => {
                    const newModules = [...formData.modules];
                    newModules[mIdx].title = e.target.value;
                    setFormData({ ...formData, modules: newModules });
                  }}
                  placeholder="Module Title"
                />
              </div>

              {/* Lessons List within Module */}
              <div className="space-y-3">
                {module.lessons.map((lesson, lIdx) => (
                  <div key={lIdx} className="flex gap-4 p-4 bg-[#1a1a1a] rounded-xl border border-white/5">
                    <input 
                      placeholder="Lesson Name"
                      className="flex-1 bg-transparent border-none outline-none text-gray-200 text-sm"
                      value={lesson.title}
                      onChange={(e) => handleLessonChange(mIdx, lIdx, 'title', e.target.value)}
                    />
                    <input 
                      placeholder="Video URL"
                      className="flex-1 bg-transparent border-none outline-none text-indigo-400 text-sm"
                      value={lesson.videoUrl}
                      onChange={(e) => handleLessonChange(mIdx, lIdx, 'videoUrl', e.target.value)}
                    />
                  </div>
                ))}
              </div>

              {/* Add Lesson Button */}
              <button 
                type="button"
                onClick={() => addLesson(mIdx)}
                className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
              >
                <Plus size={14} /> Add Lesson
              </button>
            </div>
          ))}
        </div>

        <button type="submit" className="flex items-center gap-2 bg-indigo-600 px-8 py-4 rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20">
          <Save size={20}/> Save All Changes
        </button>
      </form>
    </div>
  );
};

export default EditCourse;