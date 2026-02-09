import { useState, useEffect } from 'react';
import { getContentSection, saveContentSection, getAllContentSections } from '../firebase/firestore';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';

const ContentSections = () => {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const { toasts, hideToast, success, error } = useToast();

  // Define all available content sections
  const availableSections = [
    {
      id: 'hero',
      name: 'Hero Section',
      description: 'Main banner on homepage',
      fields: [
        { name: 'title', label: 'Main Title', type: 'text', required: true },
        { name: 'subtitle', label: 'Subtitle', type: 'textarea', rows: 2 },
        { name: 'buttonText', label: 'Button Text', type: 'text' },
        { name: 'buttonLink', label: 'Button Link', type: 'text' }
      ]
    },
    {
      id: 'homeAbout',
      name: 'Home About Cards',
      description: 'Three feature cards on homepage',
      fields: [
        { name: 'items', label: 'Cards', type: 'array', itemFields: [
          { name: 'icon', label: 'Icon URL', type: 'text' },
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'desc', label: 'Description', type: 'textarea', rows: 3 }
        ]}
      ]
    },
    {
      id: 'awrapper',
      name: 'Achievement Stats',
      description: 'Statistics section with numbers',
      fields: [
        { name: 'items', label: 'Stats', type: 'array', itemFields: [
          { name: 'icon', label: 'Icon URL', type: 'text' },
          { name: 'data', label: 'Number/Data', type: 'text', required: true },
          { name: 'title', label: 'Title', type: 'text', required: true }
        ]}
      ]
    },
    {
      id: 'pillars',
      name: 'Why IMS - Pillars',
      description: 'Six pillars of excellence',
      fields: [
        { name: 'items', label: 'Pillars', type: 'array', itemFields: [
          { name: 'icon', label: 'Icon Name', type: 'text' },
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'desc', label: 'Description', type: 'textarea', rows: 2 }
        ]}
      ]
    },
    {
      id: 'timeline',
      name: 'School Timeline',
      description: 'Historical milestones',
      fields: [
        { name: 'items', label: 'Timeline Events', type: 'array', itemFields: [
          { name: 'year', label: 'Year', type: 'text', required: true },
          { name: 'icon', label: 'Icon Name', type: 'text' },
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'desc', label: 'Description', type: 'textarea', rows: 2 }
        ]}
      ]
    },
    {
      id: 'testimonials',
      name: 'Testimonials',
      description: 'Student and parent testimonials',
      fields: [
        { name: 'items', label: 'Testimonials', type: 'array', itemFields: [
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'arabicName', label: 'Arabic Name', type: 'text' },
          { name: 'post', label: 'Position/Role', type: 'text' },
          { name: 'desc', label: 'Testimonial Text', type: 'textarea', rows: 4 }
        ]}
      ]
    },
    {
      id: 'neetProgram',
      name: 'NEET Program',
      description: 'NEET preparation program details',
      fields: [
        { name: 'title', label: 'Main Title', type: 'text', required: true },
        { name: 'subtitle', label: 'Subtitle', type: 'text' },
        { name: 'foundation', label: 'Foundation Program', type: 'object', objectFields: [
          { name: 'name', label: 'Program Name', type: 'text' },
          { name: 'for', label: 'For Classes', type: 'text' },
          { name: 'duration', label: 'Duration', type: 'text' },
          { name: 'desc', label: 'Description', type: 'textarea', rows: 3 },
          { name: 'highlight', label: 'Highlight', type: 'text' }
        ]},
        { name: 'target', label: 'Target Program', type: 'object', objectFields: [
          { name: 'name', label: 'Program Name', type: 'text' },
          { name: 'for', label: 'For Classes', type: 'text' },
          { name: 'duration', label: 'Duration', type: 'text' },
          { name: 'desc', label: 'Description', type: 'textarea', rows: 3 },
          { name: 'highlight', label: 'Highlight', type: 'text' }
        ]},
        { name: 'features', label: 'Features', type: 'stringArray' },
        { name: 'results', label: 'Results', type: 'array', itemFields: [
          { name: 'name', label: 'Student Name', type: 'text', required: true },
          { name: 'arabicName', label: 'Arabic Name', type: 'text' },
          { name: 'score', label: 'Score', type: 'text', required: true },
          { name: 'year', label: 'Year', type: 'text', required: true }
        ]}
      ]
    },
    {
      id: 'team',
      name: 'Team Members',
      description: 'Faculty and staff',
      fields: [
        { name: 'items', label: 'Team Members', type: 'array', itemFields: [
          { name: 'cover', label: 'Image URL', type: 'text' },
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'work', label: 'Position', type: 'text', required: true }
        ]}
      ]
    }
  ];

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    try {
      setLoading(true);
      const sectionsData = await getAllContentSections();
      setSections(sectionsData);
    } catch (err) {
      console.error('Error loading sections:', err);
      error('Failed to load content sections');
    } finally {
      setLoading(false);
    }
  };

  const handleSectionSelect = async (sectionId) => {
    try {
      setLoading(true);
      setSelectedSection(sectionId);
      const sectionData = await getContentSection(sectionId);
      
      if (sectionData) {
        setContent(sectionData);
      } else {
        // Initialize with empty content
        const section = availableSections.find(s => s.id === sectionId);
        const initialContent = {};
        section.fields.forEach(field => {
          if (field.type === 'array') {
            initialContent[field.name] = [];
          } else if (field.type === 'stringArray') {
            initialContent[field.name] = [];
          } else if (field.type === 'object') {
            initialContent[field.name] = {};
          } else {
            initialContent[field.name] = '';
          }
        });
        setContent(initialContent);
      }
    } catch (err) {
      console.error('Error loading section content:', err);
      error('Failed to load section content');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedSection) {
      error('Please select a section first');
      return;
    }

    try {
      setSaving(true);
      await saveContentSection(selectedSection, {
        ...content,
        updatedAt: new Date().toISOString()
      });
      success('Content saved successfully!');
      loadSections();
    } catch (err) {
      console.error('Error saving content:', err);
      error('Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field, value, onChange, parentPath = '') => {
    const fieldPath = parentPath ? `${parentPath}.${field.name}` : field.name;

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(fieldPath, e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={field.label}
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => onChange(fieldPath, e.target.value)}
            rows={field.rows || 4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={field.label}
            required={field.required}
          />
        );

      case 'stringArray':
        return (
          <div className="space-y-2">
            {(value || []).map((item, index) => (
              <div key={index} className="flex space-x-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newArray = [...(value || [])];
                    newArray[index] = e.target.value;
                    onChange(fieldPath, newArray);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={`${field.label} ${index + 1}`}
                />
                <button
                  onClick={() => {
                    const newArray = (value || []).filter((_, i) => i !== index);
                    onChange(fieldPath, newArray);
                  }}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={() => onChange(fieldPath, [...(value || []), ''])}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Add Item
            </button>
          </div>
        );

      case 'array':
        return (
          <div className="space-y-4">
            {(value || []).map((item, index) => (
              <div key={index} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-center mb-3">
                  <h5 className="font-medium text-gray-700">Item {index + 1}</h5>
                  <button
                    onClick={() => {
                      const newArray = (value || []).filter((_, i) => i !== index);
                      onChange(fieldPath, newArray);
                    }}
                    className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
                <div className="space-y-3">
                  {field.itemFields.map(itemField => (
                    <div key={itemField.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {itemField.label} {itemField.required && <span className="text-red-500">*</span>}
                      </label>
                      {renderField(
                        itemField,
                        item[itemField.name],
                        (path, val) => {
                          const newArray = [...(value || [])];
                          newArray[index] = { ...newArray[index], [itemField.name]: val };
                          onChange(fieldPath, newArray);
                        }
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                const newItem = {};
                field.itemFields.forEach(f => {
                  newItem[f.name] = '';
                });
                onChange(fieldPath, [...(value || []), newItem]);
              }}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Add {field.label}
            </button>
          </div>
        );

      case 'object':
        return (
          <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 space-y-3">
            {field.objectFields.map(objField => (
              <div key={objField.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {objField.label} {objField.required && <span className="text-red-500">*</span>}
                </label>
                {renderField(
                  objField,
                  (value || {})[objField.name],
                  (path, val) => {
                    onChange(fieldPath, { ...(value || {}), [objField.name]: val });
                  }
                )}
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  const updateContent = (path, value) => {
    const keys = path.split('.');
    const newContent = { ...content };
    let current = newContent;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    setContent(newContent);
  };

  const currentSection = availableSections.find(s => s.id === selectedSection);

  return (
    <div className="space-y-6">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => hideToast(toast.id)}
          duration={toast.duration}
        />
      ))}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800">Content Sections</h2>
        <p className="text-gray-600 mt-2">Manage dynamic content for all website sections</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Select Section</h3>
            </div>
            <div className="p-2 max-h-[600px] overflow-y-auto">
              {availableSections.map((section) => {
                const sectionData = sections.find(s => s.id === section.id);
                const isPublished = !!sectionData;
                
                return (
                  <button
                    key={section.id}
                    onClick={() => handleSectionSelect(section.id)}
                    className={`w-full text-left p-4 rounded-lg mb-2 transition-all ${
                      selectedSection === section.id
                        ? 'bg-blue-50 border-2 border-blue-500'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{section.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">{section.description}</p>
                        {isPublished && sectionData.updatedAt && (
                          <p className="text-xs text-gray-400 mt-2">
                            Updated: {new Date(sectionData.updatedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div>
                        {isPublished ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            Empty
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedSection ? (
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800">
                  Edit: {currentSection?.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">{currentSection?.description}</p>
              </div>
              
              {loading ? (
                <LoadingSpinner size="lg" text="Loading content..." />
              ) : (
                <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto">
                  {currentSection?.fields.map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      {renderField(field, content[field.name], updateContent)}
                    </div>
                  ))}

                  <div className="flex justify-end space-x-4 pt-6 border-t sticky bottom-0 bg-white">
                    <button
                      onClick={() => {
                        setSelectedSection(null);
                        setContent({});
                      }}
                      className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Section Selected</h3>
              <p className="text-gray-500">Select a section from the sidebar to start editing</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentSections;
