import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  EnvelopeIcon, 
  TrashIcon, 
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const NewsletterSubscribers = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubscribers, setSelectedSubscribers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Fetch all subscribers
  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/newsletter/subscribers');
      setSubscribers(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscribers:', error);
      toast.error('Failed to load newsletter subscribers');
      setLoading(false);
    }
  };

  // Load subscribers on component mount
  useEffect(() => {
    fetchSubscribers();
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const filteredResults = subscribers.filter(subscriber => 
      subscriber.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setSearchResults(filteredResults);
  }, [searchTerm, subscribers]);

  // Handle checkbox selection
  const handleSelect = (id) => {
    if (selectedSubscribers.includes(id)) {
      setSelectedSubscribers(selectedSubscribers.filter(item => item !== id));
    } else {
      setSelectedSubscribers([...selectedSubscribers, id]);
    }
  };

  // Handle select all checkbox
  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    
    if (newSelectAll) {
      const displayedSubscribers = isSearching ? searchResults : subscribers;
      setSelectedSubscribers(displayedSubscribers.map(subscriber => subscriber._id));
    } else {
      setSelectedSubscribers([]);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Delete a subscriber
  const handleDelete = async (email) => {
    if (window.confirm(`Are you sure you want to delete the subscriber with email: ${email}?`)) {
      try {
        await axios.delete(`/api/newsletter/unsubscribe/${email}`);
        fetchSubscribers(); // Refresh the list
        toast.success('Subscriber successfully removed');
      } catch (error) {
        console.error('Error removing subscriber:', error);
        toast.error('Failed to remove subscriber');
      }
    }
  };

  // Get displayed subscribers based on search state
  const displayedSubscribers = isSearching ? searchResults : subscribers;

  return (
    <div className="email-templates-page">
      <h1 className="text-2xl font-serif mb-6">Newsletter Subscribers</h1>
      
      {/* Search and actions bar */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between gap-4">
        <div className="search-bar relative">
          <input
            type="text"
            placeholder="Search by email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border rounded-md w-full sm:w-64 pl-10"
          />
          <EnvelopeIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={fetchSubscribers}
            className="px-4 py-2 bg-[#c0a483] text-white rounded hover:bg-[#a88a69] transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
      
      {/* Subscribers table */}
      {loading ? (
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483] mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading subscribers...</p>
        </div>
      ) : displayedSubscribers.length > 0 ? (
        <div className="overflow-x-auto shadow rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                      checked={selectAll}
                      onChange={handleSelectAll}
                    />
                  </div>
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subscription Date
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Email Sent
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confirmed
                </th>
                <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayedSubscribers.map((subscriber) => (
                <tr key={subscriber._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                        checked={selectedSubscribers.includes(subscriber._id)}
                        onChange={() => handleSelect(subscriber._id)}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {subscriber.email}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(subscriber.subscriptionDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(subscriber.lastEmailSent)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${subscriber.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {subscriber.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {subscriber.isConfirmed ? (
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircleIcon className="w-5 h-5 text-red-500" />
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleDelete(subscriber.email)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-10">
          <EnvelopeIcon className="h-12 w-12 text-gray-400 mx-auto" />
          <p className="mt-2 text-gray-500">No subscribers found</p>
          {isSearching && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-2 text-[#c0a483] hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default NewsletterSubscribers; 