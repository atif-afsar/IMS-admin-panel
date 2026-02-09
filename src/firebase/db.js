import { db } from "./config";
import { 
  collection, 
  getDocs, 
  getDoc,
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";

/**
 * Get all documents from a collection
 * @param {string} collectionName - Name of the collection
 * @param {Object} options - Optional query options
 * @param {string} options.orderByField - Field to order by
 * @param {string} options.orderDirection - 'asc' or 'desc'
 * @param {number} options.limitCount - Limit number of documents
 * @param {Object} options.whereClause - Where clause {field, operator, value}
 * @returns {Promise<Array>} Array of documents with id
 */
export const getAllDocuments = async (collectionName, options = {}) => {
  try {
    const collectionRef = collection(db, collectionName);
    let q = collectionRef;

    // Apply where clause if provided
    if (options.whereClause) {
      const { field, operator, value } = options.whereClause;
      q = query(q, where(field, operator, value));
    }

    // Apply ordering if provided
    if (options.orderByField) {
      const direction = options.orderDirection || 'asc';
      q = query(q, orderBy(options.orderByField, direction));
    }

    // Apply limit if provided
    if (options.limitCount) {
      q = query(q, limit(options.limitCount));
    }

    const querySnapshot = await getDocs(q);
    const documents = [];
    
    querySnapshot.forEach((doc) => {
      documents.push({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore Timestamps to JavaScript Date objects
        createdAt: doc.data().createdAt?.toDate?.() || null,
        updatedAt: doc.data().updatedAt?.toDate?.() || null,
      });
    });

    console.log(`✅ Retrieved ${documents.length} documents from ${collectionName}`);
    return documents;
  } catch (error) {
    console.error(`❌ Error getting documents from ${collectionName}:`, error);
    throw new Error(`Failed to get documents: ${error.message}`);
  }
};

/**
 * Get a single document by ID
 * @param {string} collectionName - Name of the collection
 * @param {string} documentId - Document ID
 * @returns {Promise<Object|null>} Document data with id or null if not found
 */
export const getDocument = async (collectionName, documentId) => {
  try {
    const docRef = doc(db, collectionName, documentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || null,
        updatedAt: data.updatedAt?.toDate?.() || null,
      };
    } else {
      console.warn(`⚠️ Document ${documentId} not found in ${collectionName}`);
      return null;
    }
  } catch (error) {
    console.error(`❌ Error getting document ${documentId} from ${collectionName}:`, error);
    throw new Error(`Failed to get document: ${error.message}`);
  }
};

/**
 * Add a new document to a collection
 * @param {string} collectionName - Name of the collection
 * @param {Object} data - Document data
 * @param {boolean} addTimestamps - Whether to add createdAt/updatedAt timestamps (default: true)
 * @returns {Promise<Object>} Object with id and data of created document
 */
export const addDocument = async (collectionName, data, addTimestamps = true) => {
  try {
    // Validate data
    if (!data || typeof data !== 'object') {
      throw new Error('Data must be a valid object');
    }

    // Prepare document data
    const documentData = { ...data };

    // Add timestamps if enabled
    if (addTimestamps) {
      documentData.createdAt = serverTimestamp();
      documentData.updatedAt = serverTimestamp();
    }

    // Add document to collection
    const collectionRef = collection(db, collectionName);
    const docRef = await addDoc(collectionRef, documentData);

    console.log(`✅ Document added to ${collectionName} with ID: ${docRef.id}`);
    
    return {
      id: docRef.id,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    console.error(`❌ Error adding document to ${collectionName}:`, error);
    throw new Error(`Failed to add document: ${error.message}`);
  }
};

/**
 * Update an existing document
 * @param {string} collectionName - Name of the collection
 * @param {string} documentId - Document ID
 * @param {Object} data - Data to update
 * @param {boolean} updateTimestamp - Whether to update the updatedAt timestamp (default: true)
 * @returns {Promise<Object>} Updated document data
 */
export const updateDocument = async (collectionName, documentId, data, updateTimestamp = true) => {
  try {
    // Validate inputs
    if (!documentId) {
      throw new Error('Document ID is required');
    }
    if (!data || typeof data !== 'object') {
      throw new Error('Data must be a valid object');
    }

    // Prepare update data
    const updateData = { ...data };

    // Add updated timestamp if enabled
    if (updateTimestamp) {
      updateData.updatedAt = serverTimestamp();
    }

    // Update document
    const docRef = doc(db, collectionName, documentId);
    await updateDoc(docRef, updateData);

    console.log(`✅ Document ${documentId} updated in ${collectionName}`);
    
    return {
      id: documentId,
      ...data,
      updatedAt: new Date(),
    };
  } catch (error) {
    console.error(`❌ Error updating document ${documentId} in ${collectionName}:`, error);
    throw new Error(`Failed to update document: ${error.message}`);
  }
};

/**
 * Delete a document from a collection
 * @param {string} collectionName - Name of the collection
 * @param {string} documentId - Document ID
 * @returns {Promise<boolean>} True if successful
 */
export const deleteDocument = async (collectionName, documentId) => {
  try {
    // Validate input
    if (!documentId) {
      throw new Error('Document ID is required');
    }

    // Delete document
    const docRef = doc(db, collectionName, documentId);
    await deleteDoc(docRef);

    console.log(`✅ Document ${documentId} deleted from ${collectionName}`);
    return true;
  } catch (error) {
    console.error(`❌ Error deleting document ${documentId} from ${collectionName}:`, error);
    throw new Error(`Failed to delete document: ${error.message}`);
  }
};

/**
 * Batch delete multiple documents
 * @param {string} collectionName - Name of the collection
 * @param {Array<string>} documentIds - Array of document IDs to delete
 * @returns {Promise<Object>} Object with success count and failed IDs
 */
export const batchDeleteDocuments = async (collectionName, documentIds) => {
  try {
    const results = {
      success: 0,
      failed: [],
      total: documentIds.length
    };

    for (const docId of documentIds) {
      try {
        await deleteDocument(collectionName, docId);
        results.success++;
      } catch (error) {
        results.failed.push({ id: docId, error: error.message });
      }
    }

    console.log(`✅ Batch delete completed: ${results.success}/${results.total} successful`);
    return results;
  } catch (error) {
    console.error(`❌ Error in batch delete:`, error);
    throw new Error(`Failed to batch delete: ${error.message}`);
  }
};

/**
 * Check if a document exists
 * @param {string} collectionName - Name of the collection
 * @param {string} documentId - Document ID
 * @returns {Promise<boolean>} True if document exists
 */
export const documentExists = async (collectionName, documentId) => {
  try {
    const docRef = doc(db, collectionName, documentId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists();
  } catch (error) {
    console.error(`❌ Error checking document existence:`, error);
    return false;
  }
};

/**
 * Get document count in a collection
 * @param {string} collectionName - Name of the collection
 * @param {Object} whereClause - Optional where clause {field, operator, value}
 * @returns {Promise<number>} Number of documents
 */
export const getDocumentCount = async (collectionName, whereClause = null) => {
  try {
    const documents = await getAllDocuments(collectionName, { whereClause });
    return documents.length;
  } catch (error) {
    console.error(`❌ Error getting document count:`, error);
    throw new Error(`Failed to get document count: ${error.message}`);
  }
};

// Export all functions as default object
export default {
  getAllDocuments,
  getDocument,
  addDocument,
  updateDocument,
  deleteDocument,
  batchDeleteDocuments,
  documentExists,
  getDocumentCount
};
