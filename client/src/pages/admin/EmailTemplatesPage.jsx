import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  EnvelopeIcon, 
  PlusIcon, 
  PencilSquareIcon, 
  TrashIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';

const EmailTemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);
  
  useEffect(() => {
    document.title = 'Email Templates - Admin Dashboard';
    fetchTemplates();
  }, []);
  
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/email-templates`, {
        withCredentials: true
      });
      setTemplates(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching email templates:', err);
      setError('Failed to load email templates. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteClick = (template) => {
    setTemplateToDelete(template);
    setShowDeleteModal(true);
  };
  
  const confirmDelete = async () => {
    if (!templateToDelete) return;
    
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/email-templates/${templateToDelete._id}`, {
        withCredentials: true
      });
      
      // Remove template from state
      setTemplates(templates.filter(t => t._id !== templateToDelete._id));
      setShowDeleteModal(false);
      setTemplateToDelete(null);
    } catch (err) {
      console.error('Error deleting template:', err);
      setError('Failed to delete template. Please try again.');
    }
  };
  
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTemplateToDelete(null);
  };
  
  const filteredTemplates = activeTab === 'all' 
    ? templates 
    : templates.filter(template => template.type === activeTab);
  
  return (
    <div className="admin-content p-3 sm:p-6">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
        <div className="flex items-center">
          <EnvelopeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-[#c0a483] mr-2" />
          <h1 className="text-xl sm:text-2xl font-serif font-semibold">Email Templates</h1>
        </div>
        
        <Link 
          to="/admin/dashboard/email-templates/new" 
          className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-black text-white text-sm sm:text-base rounded-md hover:bg-[#c0a483] transition-colors"
        >
          <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
          <span>Add Template</span>
        </Link>
      </div>
      
      {error && (
        <div className="mb-4 sm:mb-6 bg-red-50 border-l-4 border-red-500 p-3 sm:p-4 rounded-md">
          <div className="flex">
            <ExclamationCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2" />
            <span className="text-red-700 text-sm sm:text-base">{error}</span>
          </div>
        </div>
      )}
      
      {/* Tabs */}
      <div className="mb-4 sm:mb-6 border-b border-gray-200">
        <nav className="flex -mb-px overflow-x-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`py-2 sm:py-4 px-3 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap ${
              activeTab === 'all'
                ? 'border-b-2 border-[#c0a483] text-[#c0a483]'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            All Templates
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`py-2 sm:py-4 px-3 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap ${
              activeTab === 'admin'
                ? 'border-b-2 border-[#c0a483] text-[#c0a483]'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Admin Templates
          </button>
          <button
            onClick={() => setActiveTab('user')}
            className={`py-2 sm:py-4 px-3 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap ${
              activeTab === 'user'
                ? 'border-b-2 border-[#c0a483] text-[#c0a483]'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            User Templates
          </button>
        </nav>
      </div>
      
      {loading ? (
        <div className="text-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-[#c0a483] mx-auto"></div>
          <p className="mt-3 text-sm sm:text-base text-gray-600 font-serif">Loading templates...</p>
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-lg shadow-sm">
          <EnvelopeIcon className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No Email Templates Found</h3>
          <p className="text-sm text-gray-500 mb-4 sm:mb-6 max-w-md mx-auto">
            {activeTab === 'all' 
              ? "You haven't created any email templates yet."
              : `You haven't created any ${activeTab} email templates yet.`
            }
          </p>
          <Link
            to="/admin/dashboard/email-templates/new"
            className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-black text-white text-sm rounded-md hover:bg-[#c0a483] transition-colors"
          >
            <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
            <span>Create Template</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="hidden sm:table-cell px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTemplates.map((template) => (
                    <tr key={template._id} className="hover:bg-gray-50">
                      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                        <div className="text-xs sm:text-sm font-medium text-gray-900">{template.name}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{template.description}</div>
                      </td>
                      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                        <span className={`px-1.5 sm:px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          template.type === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {template.type === 'admin' ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500 max-w-[120px] sm:max-w-none truncate">
                        {template.subject}
                      </td>
                      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                        <span className={`px-1.5 sm:px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          template.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {template.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {new Date(template.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                        <Link
                          to={`/admin/dashboard/email-templates/${template._id}`}
                          className="text-indigo-600 hover:text-indigo-900 mr-3 sm:mr-4 inline-flex items-center"
                        >
                          <PencilSquareIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          <span className="hidden sm:inline">Edit</span>
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(template)}
                          className="text-red-600 hover:text-red-900 inline-flex items-center"
                        >
                          <TrashIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-red-100 sm:mx-0">
                    <ExclamationCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-base sm:text-lg leading-6 font-medium text-gray-900">Delete Template</h3>
                    <div className="mt-2">
                      <p className="text-xs sm:text-sm text-gray-500">
                        Are you sure you want to delete <strong>{templateToDelete?.name}</strong>? This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={cancelDelete}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailTemplatesPage; 