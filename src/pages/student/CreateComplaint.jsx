import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createComplaint, getPublicDepartments } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Send, User, Book, Tag, Upload, ChevronRight, X } from 'lucide-react';

const departmentsList = {
  'Support Department': ['LMS Related', 'Courses Related', 'Challan Related', 'Assignment/Quiz Related'],
  'Technical Department': ['Candidate Portal', 'LMS Portal Not Assign / Error', 'Assignment/Quiz Uploading Unavailable Issues', 'Course/Lecture', 'Scholarship Form'],
};

const CreateComplaint = () => {
  const { user } = useSelector(state => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [depts, setDepts] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [formData, setFormData] = useState({
    department: '', subDepartment: '', subject: '', description: '',
  });

  React.useEffect(() => {
    const fetchDepts = async () => {
      try {
        const data = await getPublicDepartments();
        // Bulletproof: handle both array and object format
        const deptsList = Array.isArray(data) ? data : (data.departments || []);
        setDepts(deptsList);
      } catch (err) {
        console.error('Failed to fetch departments');
      }
    };
    fetchDepts();
  }, []);

  const update = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 5) {
      toast.error('You can only upload up to 5 files');
      return;
    }
    setSelectedFiles([...selectedFiles, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('department', formData.department);
    data.append('subDepartment', formData.subDepartment);
    data.append('subject', formData.subject);
    data.append('description', formData.description);

    selectedFiles.forEach((file) => {
      data.append('attachments', file);
    });

    try {
      console.log("📤 Submitting complaint to:", "https://compalint-portal.onrender.com/api/complaints");
      const result = await createComplaint(data);
      console.log("✅ Submission Success:", result);
      toast.success('Complaint submitted successfully!');
      navigate('/student/tickets');
    } catch (error) {
      console.error("❌ Submission Failed:", error);
      const errorMsg = error.response?.data?.message || 'Failed to submit complaint';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-slate-400">
        <span>Student</span>
        <ChevronRight size={14} />
        <span className="text-gov-primary font-semibold">Create Complaint</span>
      </div>

      <div className="card">
        {/* Green header bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-gov-dark via-gov-mid to-gov-accent" />

        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900 mb-1">Submit New Complaint</h1>
          <p className="text-slate-500 text-sm mb-8">All fields marked with * are required</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Auto-fill row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Student Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={17} />
                  <input type="text" disabled className="input pl-10 bg-slate-50 text-slate-400 cursor-not-allowed" value={user?.name || ''} />
                </div>
              </div>
              <div>
                <label className="label">Student ID</label>
                <div className="relative">
                  <Book className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={17} />
                  <input type="text" disabled className="input pl-10 bg-slate-50 text-slate-400 cursor-not-allowed" value={user?.rollNo || ''} />
                </div>
              </div>
            </div>

            {/* Department + Sub */}
            <div className={`grid grid-cols-1 ${formData.department && (formData.department === 'Others' || formData.department === 'Other' || !departmentsList[formData.department]) ? 'sm:grid-cols-1' : 'sm:grid-cols-2'} gap-5`}>
              <div>
                <label className="label">Department *</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <select
                    required className="input pl-10 appearance-none"
                    value={formData.department}
                    onChange={(e) => {
                      const dept = e.target.value;
                      const hasSub = departmentsList[dept] && dept !== 'Others' && dept !== 'Other';
                      setFormData({ ...formData, department: dept, subDepartment: hasSub ? '' : 'None' });
                    }}
                  >
                    <option value="">Select Department</option>
                    {depts.map(dept => (
                      <option key={dept._id} value={dept.name}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {formData.department && formData.department !== 'Others' && formData.department !== 'Other' && departmentsList[formData.department] && (
                <div>
                  <label className="label">Sub-department *</label>
                  <select
                    required className="input appearance-none"
                    value={formData.subDepartment}
                    onChange={update('subDepartment')}
                  >
                    <option value="">Select Sub-department</option>
                    {(departmentsList[formData.department] || []).map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Subject */}
            <div>
              <label className="label">Subject *</label>
              <input
                type="text" required className="input"
                placeholder="Brief summary of your issue"
                value={formData.subject}
                onChange={update('subject')}
              />
            </div>

            {/* Description */}
            <div>
              <label className="label">Detailed Description *</label>
              <textarea
                required rows={5} className="input resize-none"
                placeholder="Describe your problem in detail…"
                value={formData.description}
                onChange={update('description')}
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="label">Attachments (Max 5)</label>
              <div
                className="relative border-2 border-dashed border-slate-200 hover:border-gov-mid rounded-xl p-8 text-center cursor-pointer transition-colors group"
                onClick={() => document.getElementById('fileInput').click()}
              >
                <input
                  id="fileInput"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.pdf,.docx"
                />
                <Upload className="mx-auto text-slate-300 group-hover:text-gov-mid mb-3 transition-colors" size={32} />
                <p className="text-sm text-slate-500 font-medium">Click to upload or drag & drop</p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG, PDF or DOCX · max 5 MB each</p>
              </div>

              {selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-3 truncate">
                        <div className="w-8 h-8 rounded bg-white flex items-center justify-center border border-slate-200 text-gov-primary font-bold text-[10px]">
                          {file.name.split('.').pop().toUpperCase()}
                        </div>
                        <span className="text-xs text-slate-600 truncate">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                        className="text-red-400 hover:text-red-600 p-1"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn btn-primary min-w-[160px]">
                {loading ? 'Uploading & Submitting…' : <><Send size={16} /> Submit Complaint</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateComplaint;
