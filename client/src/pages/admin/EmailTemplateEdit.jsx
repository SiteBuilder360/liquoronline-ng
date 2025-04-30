import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  EnvelopeIcon, 
  ArrowLeftIcon,
  CodeBracketIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  EyeIcon,
  PlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';
import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-html';
import 'ace-builds/src-noconflict/theme-github';
import 'ace-builds/src-noconflict/ext-language_tools';

const EmailTemplateEdit = ({ isNew }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'user',
    subject: '',
    description: '',
    template: '',
    variables: [],
    active: true
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [newVariable, setNewVariable] = useState('');
  
  useEffect(() => {
    document.title = isNew ? 'Create Email Template' : 'Edit Email Template';
    
    if (!isNew && id) {
      fetchTemplateData();
    }
  }, [isNew, id]);
  
  const fetchTemplateData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/email-templates/${id}`, {
        withCredentials: true
      });
      setFormData(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching template data:', err);
      setError('Failed to load template data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleTemplateChange = (value) => {
    setFormData(prev => ({
      ...prev,
      template: value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const payload = { ...formData };
      
      const url = isNew 
        ? `${import.meta.env.VITE_API_BASE_URL}/api/email-templates`
        : `${import.meta.env.VITE_API_BASE_URL}/api/email-templates/${id}`;
      
      const method = isNew ? 'post' : 'put';
      
      const response = await axios[method](url, payload, {
        withCredentials: true
      });
      
      setSuccess(isNew ? 'Template created successfully!' : 'Template updated successfully!');
      
      // Navigate back to templates list after a short delay
      if (isNew) {
        setTimeout(() => {
          navigate(`/admin/dashboard/email-templates/${response.data._id}`);
        }, 1500);
      }
    } catch (err) {
      console.error('Error saving template:', err);
      setError(err.response?.data?.message || 'Failed to save template. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const addVariable = () => {
    if (!newVariable || formData.variables.includes(newVariable)) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      variables: [...prev.variables, newVariable]
    }));
    
    setNewVariable('');
  };
  
  const removeVariable = (variable) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.filter(v => v !== variable)
    }));
  };
  
  const renderHtmlPreview = () => {
    return { __html: formData.template };
  };
  
  // Create a blob URL for the iframe preview
  const getPreviewUrl = () => {
    if (!formData.template) return '';
    
    // Add base styles to contain the preview within the iframe
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          ${formData.template}
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    return URL.createObjectURL(blob);
  };
  
  // Clean up blob URL when component unmounts
  useEffect(() => {
    return () => {
      if (previewMode) {
        URL.revokeObjectURL(getPreviewUrl());
      }
    };
  }, [previewMode]);
  
  return (
    <div className="admin-content p-3 sm:p-6">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
        <div className="flex items-center">
          <EnvelopeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-[#c0a483] mr-2" />
          <h1 className="text-xl sm:text-2xl font-serif font-semibold">
            {isNew ? 'Create Email Template' : 'Edit Email Template'}
          </h1>
        </div>
        
        <button 
          onClick={() => navigate('/admin/dashboard/email-templates')}
          className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 rounded-md text-sm sm:text-base hover:bg-gray-50 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
          <span>Back to Templates</span>
        </button>
      </div>
      
      {error && (
        <div className="mb-4 sm:mb-6 bg-red-50 border-l-4 border-red-500 p-3 sm:p-4 rounded-md">
          <div className="flex">
            <ExclamationCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2" />
            <span className="text-sm sm:text-base text-red-700">{error}</span>
          </div>
        </div>
      )}
      
      {success && (
        <div className="mb-4 sm:mb-6 bg-green-50 border-l-4 border-green-500 p-3 sm:p-4 rounded-md">
          <div className="flex">
            <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2" />
            <span className="text-sm sm:text-base text-green-700">{success}</span>
          </div>
        </div>
      )}
      
      {loading && !isNew ? (
        <div className="text-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-[#c0a483] mx-auto"></div>
          <p className="mt-3 text-sm sm:text-base text-gray-600 font-serif">Loading template...</p>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <form onSubmit={handleSubmit}>
            <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
                <div>
                  <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Template Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="subject" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Email Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="description" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
                <div>
                  <label htmlFor="type" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Template Type
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm"
                    required
                  >
                    <option value="admin">Admin</option>
                    <option value="user">User</option>
                  </select>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="active"
                    name="active"
                    checked={formData.active}
                    onChange={handleChange}
                    className="h-4 w-4 sm:h-5 sm:w-5 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                  />
                  <label htmlFor="active" className="ml-2 block text-xs sm:text-sm text-gray-700">
                    Active
                  </label>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4 sm:pt-5">
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Template Variables</h3>
                <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  Add variables that can be used in the template (e.g., "userName", "orderNumber", etc.)
                </p>
                
                <div className="flex mb-2">
                  <input
                    type="text"
                    value={newVariable}
                    onChange={(e) => setNewVariable(e.target.value)}
                    placeholder="Enter variable name"
                    className="block w-full rounded-l-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={addVariable}
                    className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 border border-transparent rounded-r-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483]"
                  >
                    <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
                    Add
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.variables.map((variable, index) => (
                    <div key={index} className="inline-flex items-center bg-gray-100 rounded-full px-2 sm:px-3 py-0.5 sm:py-1">
                      <span className="text-xs sm:text-sm text-gray-700 mr-1">{`{{${variable}}}`}</span>
                      <button
                        type="button"
                        onClick={() => removeVariable(variable)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  ))}
                  {formData.variables.length === 0 && (
                    <p className="text-xs sm:text-sm text-gray-500">No variables added yet.</p>
                  )}
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4 sm:pt-5">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-2 sm:mb-3 gap-2 sm:gap-0">
                  <h3 className="text-base sm:text-lg font-medium text-gray-900">HTML Template</h3>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setPreviewMode(false)}
                      className={`inline-flex items-center px-2 sm:px-3 py-1 sm:py-2 border ${!previewMode ? 'border-[#c0a483] bg-[#f8f5f0] text-[#c0a483]' : 'border-gray-300 text-gray-700'} rounded-md text-xs sm:text-sm font-medium focus:outline-none`}
                    >
                      <CodeBracketIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode(true)}
                      className={`inline-flex items-center px-2 sm:px-3 py-1 sm:py-2 border ${previewMode ? 'border-[#c0a483] bg-[#f8f5f0] text-[#c0a483]' : 'border-gray-300 text-gray-700'} rounded-md text-xs sm:text-sm font-medium focus:outline-none`}
                    >
                      <EyeIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
                      Preview
                    </button>
                  </div>
                </div>
                
                {previewMode ? (
                  <div className="border border-gray-300 rounded-md h-64 sm:h-96 overflow-hidden bg-white">
                    {formData.template ? (
                      <iframe
                        src={getPreviewUrl()}
                        title="Template Preview"
                        width="100%"
                        height="100%"
                        className="border-none"
                        sandbox="allow-scripts"
                      ></iframe>
                    ) : (
                      <p className="text-gray-500 text-center py-10 text-xs sm:text-sm">No template content to preview.</p>
                    )}
                  </div>
                ) : (
                  <AceEditor
                    mode="html"
                    theme="github"
                    name="template-editor"
                    value={formData.template}
                    onChange={handleTemplateChange}
                    width="100%"
                    height="300px"
                    fontSize={14}
                    showPrintMargin={false}
                    showGutter={true}
                    highlightActiveLine={true}
                    setOptions={{
                      enableBasicAutocompletion: true,
                      enableLiveAutocompletion: true,
                      enableSnippets: true,
                      showLineNumbers: true,
                      tabSize: 2,
                    }}
                    className="border border-gray-300 rounded-md sm:h-[400px]"
                  />
                )}
              </div>
            </div>
            
            <div className="px-3 sm:px-6 py-3 sm:py-4 bg-gray-50 text-right">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="animate-spin inline-block h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white rounded-full mr-2"></span>
                    {isNew ? 'Creating...' : 'Saving...'}
                  </>
                ) : (
                  <>{isNew ? 'Create Template' : 'Save Changes'}</>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmailTemplateEdit; 