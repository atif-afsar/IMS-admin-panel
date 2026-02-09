import React, { useState, useEffect } from 'react';
import { getAllDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/db';
import { deleteFile } from '../firebase/storage';
import FileUpload from '../components/FileUpload';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    description: '',
    location: '',
    status: 'published',
    imageURL: '',
    imageName: '',
    imagePath: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await getAllDocuments('events', {
        orderByField: 'date',
        orderDirection: 'desc'
      });
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
      setError('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (event = null) => {
    if (event) {
      setEditingEvent(event);
      // Format date for input field (YYYY-MM-DD)
      const eventDate = event.date ? new Date(event.date).toISOString().split('T')[0] : '';
      setFormData({
        title: event.title,
        date: eventDate,
        description: event.description,
        location: event.location || '',
        status: event.status,
        imageURL: event.imageURL || '',
        imageName: event.imageName || '',
        imagePath: event.imagePath || ''
      });
    } else {
      setEditingEvent(null);
      setFormData({
        title: '',
        date: '',
        description: '',
        location: '',
        status: 'published',
        imageURL: '',
        imageName: '',
        imagePath: ''
      });
    }
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEvent(null);
    setFormData({
      title: '',
      date: '',
      description: '',
      location: '',
      status: 'published',
      imageURL: '',
      imageName: '',
      imagePath: ''
    });
    setError('');
  };

  const handleFileUploadComplete = (uploadResult) => {
    console.log('File uploaded:', uploadResult);
    setFormData(prevData => ({
      ...prevData,
      imageURL: uploadResult.downloadURL,
      imageName: uploadResult.name,
      imagePath: uploadResult.fullPath
    }));
    setSuccess('Image uploaded successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRemoveImage = () => {
    if (window.confirm('Are you sure you want to remove this image?')) {
      setFormData({
        ...formData,
        imageURL: '',
        imageName: '',
        imagePath: ''
      });
      setSuccess('Image removed');
      setTimeout(() => setSuccess(''), 2000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.date || !formData.description.trim()) {
      setError('Title, date, and description are required');
      return;
    }

    try {
      const dataToSave = {
        title: formData.title,
        date: new Date(formData.date).toISOString(),
        description: formData.description,
        location: formData.location,
        status: formData.status
      };

      // Only add image fields if they exist
      if (formData.imageURL) {
        dataToSave.imageURL = formData.imageURL;
        dataToSave.imageName = formData.imageName;
        dataToSave.imagePath = formData.imagePath;
      }

      if (editingEvent) {
        await updateDocument('events', editingEvent.id, dataToSave);
        setSuccess('Event updated successfully!');
      } else {
        await addDocument('events', dataToSave);
        setSuccess('Event added successfully!');
      }
      
      handleCloseModal();
      fetchEvents();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error saving event:', error);
      setError('Failed to save event: ' + error.message);
    }
  };

  const handleDelete = async (event) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      // Delete image from Storage if exists
      if (event.imagePath) {
        try {
          await deleteFile(event.imagePath);
        } catch (error) {
          console.warn('Image deletion failed:', error);
        }
      }
      
      // Delete from Firestore
      await deleteDocument('events', event.id);
      
      setSuccess('Event deleted successfully!');
      fetchEvents();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting event:', error);
      setError('Failed to delete event: ' + error.message);
    }
  };

  const handleToggleStatus = async (event) => {
    try {
      const newStatus = event.status === 'published' ? 'unpublished' : 'published';
      await updateDocument('events', event.id, { status: newStatus });
      setSuccess(`Event ${newStatus === 'published' ? 'published' : 'unpublished'} successfully!`);
      fetchEvents();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error toggling status:', error);
      setError('Failed to update status: ' + error.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isUpcoming = (dateString) => {
    return new Date(dateString) > new Date();
  };

  const filteredEvents = filterStatus === 'all' 
    ? events 
    : filterStatus === 'upcoming'
    ? events.filter(e => isUpcoming(e.date))
    : filterStatus === 'past'
    ? events.filter(e => !isUpcoming(e.date))
    : events.filter(e => e.status === filterStatus);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Events Management</h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1">Manage school events and calendar</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-semibold shadow-lg transition duration-200 flex items-center space-x-2 justify-center w-full sm:w-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded mx-4 sm:mx-0">
          <p className="font-medium text-sm sm:text-base">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded mx-4 sm:mx-0">
          <p className="font-medium text-sm sm:text-base">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Filter:</label>
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All Events' },
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
              { value: 'published', label: 'Published' },
              { value: 'unpublished', label: 'Unpublished' }
            ].map(filter => (
              <button
                key={filter.value}
                onClick={() => setFilterStatus(filter.value)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition duration-200 ${
                  filterStatus === filter.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <span className="text-xs sm:text-sm text-gray-600 sm:ml-auto">
            {filteredEvents.length} event(s)
          </span>
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-12 px-4">
            <svg className="w-12 sm:w-16 h-12 sm:h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No events yet</h3>
            <p className="text-sm sm:text-base text-gray-500 mb-4">Get started by creating your first event</p>
            <button
              onClick={() => handleOpenModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition duration-200"
            >
              Add Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 p-4 sm:p-6">
            {filteredEvents.map((event) => (
              <div key={event.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                {/* Event Image */}
                {event.imageURL ? (
                  <div className="h-40 sm:h-48 overflow-hidden bg-gray-100">
                    <img
                      src={event.imageURL}
                      alt={event.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-40 sm:h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <svg className="w-12 sm:w-16 h-12 sm:h-16 text-white opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}

                {/* Event Content */}
                <div className="p-3 sm:p-4">
                  {/* Date Badge */}
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className={`inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-semibold ${
                      isUpcoming(event.date)
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="truncate">{formatDate(event.date)}</span>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(event)}
                      className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${
                        event.status === 'published'
                          ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      } transition duration-200`}
                    >
                      {event.status === 'published' ? 'Published' : 'Unpublished'}
                    </button>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                    {event.title}
                  </h3>

                  {/* Location */}
                  {event.location && (
                    <div className="flex items-start text-xs sm:text-sm text-gray-600 mb-2">
                      <svg className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="line-clamp-1">{event.location}</span>
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-gray-600 mb-4 line-clamp-3">
                    {event.description}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-100 gap-2">
                    <button
                      onClick={() => handleOpenModal(event)}
                      className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium flex items-center"
                    >
                      <svg className="w-3.5 sm:w-4 h-3.5 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(event)}
                      className="text-red-600 hover:text-red-800 text-xs sm:text-sm font-medium flex items-center"
                    >
                      <svg className="w-3.5 sm:w-4 h-3.5 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                  {editingEvent ? 'Edit Event' : 'Add New Event'}
                </h2>
                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 p-1">
                  <svg className="w-5 sm:w-6 h-5 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="e.g., Annual Day 2024"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="e.g., School Auditorium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="4"
                    className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="Enter event description"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                  >
                    <option value="published">Published</option>
                    <option value="unpublished">Unpublished</option>
                  </select>
                </div>

                {/* Event Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Image (Optional)
                  </label>
                  
                  {formData.imageURL ? (
                    <div className="border-2 border-green-300 rounded-lg p-3 sm:p-4 bg-green-50">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <img 
                            src={formData.imageURL} 
                            alt="Preview" 
                            className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded border-2 border-green-400 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                              <p className="text-sm font-medium text-gray-900 truncate">{formData.imageName}</p>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 w-fit">
                                ✓ Uploaded
                              </span>
                            </div>
                            <a 
                              href={formData.imageURL} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:underline"
                            >
                              View image
                            </a>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="text-red-600 hover:text-red-800 p-2 self-end sm:self-auto"
                          title="Remove image"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <FileUpload 
                      onUploadComplete={handleFileUploadComplete}
                      folder="events"
                      acceptedTypes=".jpg,.jpeg,.png,.webp"
                      maxSizeMB={5}
                    />
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="w-full sm:w-auto px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition duration-200"
                  >
                    {editingEvent ? 'Update Event' : 'Add Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
