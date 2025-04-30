import { useState, useEffect } from 'react';
import { ArrowDownTrayIcon, ArchiveBoxIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import '../../styles/admin.css';

function BackupsManagement() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

  useEffect(() => {
    document.title = 'Backup Management - Admin Dashboard';
    loadBackups();
  }, []);

  const loadBackups = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/backups`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch backups: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Fetched backups:', data.backups);
      setBackups(data.backups || []);
    } catch (err) {
      console.error('Error loading backups:', err);
      setError('Failed to load backup data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadBackups();
    setRefreshing(false);
  };

  const handleDownload = async (backupPath) => {
    try {
      console.log('Original backupPath:', backupPath);
      
      // Extract just the filename from the path
      const filename = backupPath.split('/').pop();
      console.log('Extracted filename:', filename);
      
      // Make sure we're requesting directly from the endpoint with the filename parameter
      const downloadUrl = `${API_URL}/backups/download/${filename}`;
      console.log('Download URL:', downloadUrl);
      
      // Use fetch with credentials to get the file
      const response = await fetch(downloadUrl, {
        credentials: 'include' // Include cookies for authentication
      });
      
      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.status} ${response.statusText}`);
      }
      
      // Get the blob from response
      const blob = await response.blob();
      
      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a link element and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (err) {
      console.error('Error downloading backup file:', err);
      alert('Failed to download backup file. Please try again.');
    }
  };

  // Format date to readable format
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-6 md:px-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
        <h1 className="text-xl sm:text-2xl font-bold flex items-center">
          <ArchiveBoxIcon className="h-6 w-6 sm:h-7 sm:w-7 mr-2 text-blue-500" />
          Excel Backup Files
        </h1>
        
        <button
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium py-1.5 sm:py-2 px-3 sm:px-4 rounded-lg flex items-center justify-center space-x-1 sm:space-x-2 text-sm sm:text-base disabled:opacity-50"
        >
          <ArrowPathIcon className={`h-4 w-4 sm:h-5 sm:w-5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>
      
      {error && (
        <div className="bg-red-50 p-3 sm:p-4 rounded-lg text-red-700 mb-4 sm:mb-6 text-sm">
          {error}
        </div>
      )}
      
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Available Backup Files</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          The system automatically creates backups of your Excel data when you upload new files. 
          Only the 5 most recent backups are kept to save storage space.
        </p>
        
        {loading ? (
          <div className="flex justify-center py-8 sm:py-12">
            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : backups.length === 0 ? (
          <div className="bg-blue-50 p-4 sm:p-6 rounded-lg text-center">
            <ArchiveBoxIcon className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-blue-500 mb-2" />
            <h3 className="text-base sm:text-lg font-medium text-blue-800 mb-1">No Backups Available</h3>
            <p className="text-xs sm:text-sm text-blue-600">
              No backup files have been created yet. Backups are automatically created when you upload new Excel files.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Backup Name
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created Date
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {backups.map((backup, index) => (
                    <tr key={index} className={index === 0 ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <ArchiveBoxIcon className={`h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 ${index === 0 ? 'text-blue-500' : 'text-gray-400'}`} />
                          <span className={`text-xs sm:text-sm ${index === 0 ? 'font-medium' : ''}`}>
                            {backup.name}
                            {index === 0 && <span className="ml-1 sm:ml-2 text-xs bg-blue-100 text-blue-800 px-1.5 sm:px-2 py-0.5 rounded-full">Latest</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {formatDate(backup.created)}
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {backup.sizeFormatted}
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm">
                        <button 
                          onClick={() => handleDownload(backup.path)}
                          className="inline-flex items-center px-2 sm:px-3 py-1 sm:py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          aria-label={`Download ${backup.name}`}
                        >
                          <ArrowDownTrayIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BackupsManagement; 