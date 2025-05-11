import { useState, useEffect } from 'react';
import { ArrowDownTrayIcon, ArchiveBoxIcon, ArrowPathIcon, PlusIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import '../../styles/admin.css';

function BackupsManagement() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [retentionCount, setRetentionCount] = useState(10);
  const [isEditingRetention, setIsEditingRetention] = useState(false);
  const [tempRetentionCount, setTempRetentionCount] = useState(10);
  const [savingRetention, setSavingRetention] = useState(false);

  const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

  useEffect(() => {
    document.title = 'Backup Management - Admin Dashboard';
    loadBackups();
    getRetentionCount();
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
      setBackups(data.backups || []);
    } catch (err) {
      console.error('Error loading backups:', err);
      setError('Failed to load backup data');
    } finally {
      setLoading(false);
    }
  };

  const getRetentionCount = async () => {
    try {
      const response = await fetch(`${API_URL}/backups/retention`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch retention count: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setRetentionCount(data.retention || 10);
      setTempRetentionCount(data.retention || 10);
    } catch (err) {
      console.error('Error loading retention count:', err);
      // Fallback to default
      setRetentionCount(10);
      setTempRetentionCount(10);
    }
  };

  const saveRetentionCount = async () => {
    setSavingRetention(true);
    try {
      const response = await fetch(`${API_URL}/backups/retention`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ retention: parseInt(tempRetentionCount) })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to save retention count: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setRetentionCount(data.retention);
      setIsEditingRetention(false);
      toast.success('Backup retention count updated successfully');
    } catch (err) {
      console.error('Error saving retention count:', err);
      toast.error('Failed to update retention count');
    } finally {
      setSavingRetention(false);
    }
  };

  const handleRetentionChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setTempRetentionCount(value);
    }
  };

  const handleCreateBackup = async () => {
    setCreatingBackup(true);
    try {
      const response = await fetch(`${API_URL}/backups/create`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create backup: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      toast.success('Backup created successfully');
      
      // Refresh the list
      await loadBackups();
    } catch (err) {
      console.error('Error creating backup:', err);
      toast.error('Failed to create backup');
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadBackups();
    setRefreshing(false);
  };

  const handleDownload = async (backupPath) => {
    try {
      // Extract just the filename from the path
      const filename = backupPath.split('/').pop();
      
      // Make sure we're requesting directly from the endpoint with the filename parameter
      const downloadUrl = `${API_URL}/backups/download/${filename}`;
      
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
        
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            onClick={handleCreateBackup}
            disabled={creatingBackup || loading}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-1.5 sm:py-2 px-3 sm:px-4 rounded-lg flex items-center justify-center space-x-1 sm:space-x-2 text-sm sm:text-base disabled:opacity-50"
          >
            <PlusIcon className={`h-4 w-4 sm:h-5 sm:w-5 ${creatingBackup ? 'animate-pulse' : ''}`} />
            <span>{creatingBackup ? 'Creating...' : 'Create Backup'}</span>
          </button>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium py-1.5 sm:py-2 px-3 sm:px-4 rounded-lg flex items-center justify-center space-x-1 sm:space-x-2 text-sm sm:text-base disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-4 w-4 sm:h-5 sm:w-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 p-3 sm:p-4 rounded-lg text-red-700 mb-4 sm:mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Retention Settings */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base sm:text-lg font-semibold flex items-center">
            <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2 text-blue-500" />
            Backup Settings
          </h2>
          
          {!isEditingRetention ? (
            <button 
              onClick={() => setIsEditingRetention(true)}
              className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium"
            >
              Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button 
                onClick={() => setIsEditingRetention(false)}
                className="text-gray-600 hover:text-gray-800 text-xs sm:text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={saveRetentionCount}
                disabled={savingRetention}
                className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium disabled:opacity-50"
              >
                {savingRetention ? 'Saving...' : 'Save'}
              </button>
            </div>
          )}
        </div>
        
        <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="text-xs sm:text-sm font-medium text-gray-700">Backup Retention Count:</div>
            
            {isEditingRetention ? (
              <div className="flex items-center">
                <input 
                  type="number" 
                  value={tempRetentionCount}
                  onChange={handleRetentionChange}
                  min="1"
                  className="w-16 sm:w-20 px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm"
                />
                <span className="ml-2 text-xs sm:text-sm text-gray-600">backups</span>
              </div>
            ) : (
              <div className="bg-blue-100 text-blue-800 font-medium px-2 py-1 rounded text-xs sm:text-sm">
                {retentionCount} backups
              </div>
            )}
          </div>
          
          <p className="mt-2 text-xs text-gray-600">
            The system will retain the {retentionCount} most recent backup files and automatically delete older ones.
          </p>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Available Backup Files</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          The system automatically creates backups of your Excel data when you upload new files. 
          Only the {retentionCount} most recent backups are kept to save storage space.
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