import React, { useState, useEffect } from 'react';
import { 
  DocumentTextIcon,
  CheckIcon, 
  ExclamationCircleIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const PrivacyPolicyManager = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [policy, setPolicy] = useState({
    title: 'Privacy Policy',
    content: '',
    lastUpdated: null,
    updatedBy: 'System'
  });
  const [originalPolicy, setOriginalPolicy] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Load privacy policy content on component mount
  useEffect(() => {
    fetchPrivacyPolicy();
  }, []);

  // Track changes
  useEffect(() => {
    if (originalPolicy) {
      const changed = policy.title !== originalPolicy.title || 
                     policy.content !== originalPolicy.content;
      setHasChanges(changed);
    }
  }, [policy, originalPolicy]);

  const fetchPrivacyPolicy = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/privacy-policy/admin');
      
      if (!response.ok) {
        throw new Error('Failed to fetch privacy policy');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setPolicy(data.data);
        setOriginalPolicy(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch privacy policy');
      }
    } catch (error) {
      console.error('Error fetching privacy policy:', error);
      // Use default content when server/database is not available
      const defaultPolicy = {
        title: 'Privacy Policy',
        content: getDefaultPrivacyPolicyContent(),
        lastUpdated: null,
        updatedBy: 'System (Offline Mode)'
      };
      setPolicy(defaultPolicy);
      setOriginalPolicy(defaultPolicy);
      setIsOfflineMode(true);
      toast.error('Cannot connect to server. Using offline mode with default content.');
    } finally {
      setIsLoading(false);
    }
  };

  // Default privacy policy content for offline/no-server scenarios
  const getDefaultPrivacyPolicyContent = () => {
    return `<h1>Privacy Policy</h1>
<p><em>Last updated: ${new Date().toLocaleDateString()}</em></p>

<p>This Privacy Policy describes how Liquor Online ("we", "our", or "us") collects, uses, and protects your information when you use our services.</p>

<h2>Information We Collect</h2>
<p>We collect information you provide directly to us, such as when you:</p>
<ul>
  <li>Create an account or make a purchase</li>
  <li>Subscribe to our newsletter</li>
  <li>Contact us for customer support</li>
  <li>Use our website and services</li>
</ul>

<h2>How We Use Your Information</h2>
<p>We use the information we collect to:</p>
<ul>
  <li>Provide, maintain, and improve our services</li>
  <li>Process transactions and send related information</li>
  <li>Send promotional communications (with your consent)</li>
  <li>Respond to your comments and questions</li>
  <li>Ensure legal compliance and protect our rights</li>
</ul>

<h2>Information Sharing</h2>
<p>We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy or as required by law.</p>

<h2>Data Security</h2>
<p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>

<h2>Your Rights</h2>
<p>You have the right to:</p>
<ul>
  <li>Access and update your personal information</li>
  <li>Request deletion of your personal information</li>
  <li>Opt-out of promotional communications</li>
  <li>File a complaint with relevant authorities</li>
</ul>

<h2>Cookies and Tracking</h2>
<p>We use cookies and similar tracking technologies to enhance your experience on our website. You can control cookie preferences through your browser settings.</p>

<h2>Changes to This Policy</h2>
<p>We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page.</p>

<h2>Contact Us</h2>
<p>If you have any questions about this Privacy Policy, please contact us at:</p>
<ul>
  <li>Email: <a href="mailto:privacy@liquoronline.ca">privacy@liquoronline.ca</a></li>
  <li>Phone: Contact us through our website</li>
  <li>Address: Please visit our contact page for our current address</li>
</ul>

<p>This privacy policy ensures we maintain transparency about how we handle your personal information while using our liquor online store services.</p>`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPolicy(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!policy.content.trim()) {
      toast.error('Content cannot be empty');
      return;
    }

    // If in offline mode, show appropriate message
    if (isOfflineMode) {
      toast.error('Cannot save changes - server is not available. Please check your connection and try again.');
      return;
    }
    
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/privacy-policy', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: policy.title,
          content: policy.content,
          updatedBy: 'Admin'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update privacy policy');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setPolicy(data.data);
        setOriginalPolicy(data.data);
        setHasChanges(false);
        setIsOfflineMode(false); // Reset offline mode on successful save
        toast.success('Privacy policy updated successfully!');
      } else {
        throw new Error(data.message || 'Failed to update privacy policy');
      }
    } catch (error) {
      console.error('Error updating privacy policy:', error);
      toast.error('Failed to update privacy policy. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (originalPolicy) {
      setPolicy({ ...originalPolicy });
      setHasChanges(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
  };

  return (
    <div className="admin-page bg-white min-h-screen">
      <div className="bg-white border-b border-gray-200 px-4 py-5 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-[#c0a483] mr-3" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 font-serif">Privacy Policy Manager</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage your website's privacy policy content
              </p>
            </div>
          </div>
          
          {/* Last Updated Info */}
          <div className="text-right text-sm text-gray-500">
            <div className="flex items-center">
              <ClockIcon className="h-4 w-4 mr-1" />
              Last updated: {formatDate(policy.lastUpdated)}
            </div>
            <div className="flex items-center mt-1">
              <UserIcon className="h-4 w-4 mr-1" />
              By: {policy.updatedBy}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Status Messages */}
        {isOfflineMode && (
          <div className="mb-6 rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex">
              <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-700">
                  <strong>Offline Mode:</strong> Cannot connect to server. Displaying default content. 
                  Changes cannot be saved until connection is restored.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {hasChanges && !isOfflineMode && (
          <div className="mb-6 rounded-md bg-yellow-50 p-4 border border-yellow-200">
            <div className="flex">
              <ExclamationCircleIcon className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  You have unsaved changes. Don't forget to save your work!
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Page Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={policy.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#c0a483] focus:border-[#c0a483]"
              placeholder="Enter page title"
            />
          </div>

          {/* Content Field with HTML Editor */}
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              Privacy Policy Content
            </label>
            <p className="text-xs text-gray-500 mb-3">
              You can use HTML tags for formatting. Basic tags like &lt;h1&gt;, &lt;h2&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;ul&gt;, &lt;ol&gt;, &lt;li&gt;, &lt;a&gt; are supported.
            </p>
            
            <textarea
              id="content"
              name="content"
              value={policy.content}
              onChange={handleChange}
              rows={20}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#c0a483] focus:border-[#c0a483] font-mono text-sm"
              placeholder="Enter your privacy policy content here..."
            />
          </div>

          {/* Preview Section */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Preview</h3>
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50 max-h-96 overflow-y-auto">
              <div 
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: policy.content || '<p className="text-gray-500">No content to preview</p>' }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasChanges || isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset Changes
            </button>
            
            <button
              type="submit"
              disabled={!hasChanges || isLoading || isOfflineMode}
              className="flex items-center px-6 py-2 text-sm font-medium text-white bg-[#c0a483] border border-transparent rounded-md hover:bg-[#a08d70] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : isOfflineMode ? (
                <>
                  <ExclamationCircleIcon className="h-4 w-4 mr-2" />
                  Cannot Save (Offline)
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4 mr-2" />
                  Save Privacy Policy
                </>
              )}
            </button>
          </div>
        </form>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">HTML Formatting Tips:</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p><code>&lt;h1&gt;Main Heading&lt;/h1&gt;</code> - Large heading</p>
            <p><code>&lt;h2&gt;Section Heading&lt;/h2&gt;</code> - Medium heading</p>
            <p><code>&lt;p&gt;Paragraph text&lt;/p&gt;</code> - Normal paragraph</p>
            <p><code>&lt;strong&gt;Bold text&lt;/strong&gt;</code> - Bold formatting</p>
            <p><code>&lt;em&gt;Italic text&lt;/em&gt;</code> - Italic formatting</p>
            <p><code>&lt;ul&gt;&lt;li&gt;List item&lt;/li&gt;&lt;/ul&gt;</code> - Bullet list</p>
            <p><code>&lt;a href="mailto:contact@example.com"&gt;Contact Us&lt;/a&gt;</code> - Links</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyManager; 