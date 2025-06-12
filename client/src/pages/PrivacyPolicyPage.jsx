import React, { useState, useEffect } from 'react';
import { DocumentTextIcon } from '@heroicons/react/24/outline';

const PrivacyPolicyPage = () => {
  const [policy, setPolicy] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Privacy Policy - Liquor Online';
    fetchPrivacyPolicy();
  }, []);

  const fetchPrivacyPolicy = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/privacy-policy');
      
      if (!response.ok) {
        throw new Error('Failed to fetch privacy policy');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setPolicy(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch privacy policy');
      }
    } catch (error) {
      console.error('Error fetching privacy policy:', error);
      // Use fallback content when server/database is not available
      setPolicy({
        title: 'Privacy Policy',
        content: getDefaultPrivacyPolicyContent(),
        lastUpdated: null,
        updatedBy: 'System'
      });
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483] mx-auto"></div>
          <p className="mt-3 text-gray-600 font-serif">Loading privacy policy...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Privacy Policy Unavailable</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <DocumentTextIcon className="h-16 w-16 text-[#c0a483] mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-900 font-serif mb-4">
              {policy?.title || 'Privacy Policy'}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Learn how we collect, use, and protect your personal information when you use our services.
            </p>
            {policy?.lastUpdated && (
              <p className="text-sm text-gray-500 mt-4">
                Last updated: {new Date(policy.lastUpdated).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="bg-white">
          {policy?.content ? (
            <div 
              className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-headings:font-serif prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-[#c0a483] hover:prose-a:text-[#a08d70] prose-ul:text-gray-700 prose-ol:text-gray-700"
              dangerouslySetInnerHTML={{ __html: policy.content }}
            />
          ) : (
            <div className="text-center py-12">
              <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No Content Available</h2>
              <p className="text-gray-600">The privacy policy content is currently being updated.</p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div className="mt-12 bg-gray-50 rounded-lg p-8 border border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 font-serif mb-4">
            Questions About Our Privacy Policy?
          </h3>
          <p className="text-gray-700 mb-4">
            If you have any questions about this privacy policy or how we handle your personal information, 
            please don't hesitate to contact us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a 
              href="/contact" 
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[#c0a483] hover:bg-[#a08d70] transition-colors duration-200"
            >
              Contact Us
            </a>
            <a 
              href="mailto:privacy@liquoronline.ca" 
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
            >
              Email Privacy Team
            </a>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-8 text-center">
          <a 
            href="/" 
            className="text-[#c0a483] hover:text-[#a08d70] font-medium transition-colors duration-200"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage; 