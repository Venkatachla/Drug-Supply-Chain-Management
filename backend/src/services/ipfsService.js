// IPFS service for file uploads
require('dotenv').config();
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const IPFS_API_URL = process.env.IPFS_API_URL || 'http://localhost:5001';
const IPFS_GATEWAY_URL = process.env.IPFS_GATEWAY_URL || 'https://ipfs.io/ipfs/';

// Upload file to IPFS
const uploadToIPFS = async (filePath) => {
  try {
    const fileStream = fs.createReadStream(filePath);
    const form = new FormData();
    form.append('file', fileStream);

    const response = await axios.post(`${IPFS_API_URL}/add`, form, {
      headers: form.getHeaders(),
      timeout: 30000,
    });

    if (response.data && response.data.Hash) {
      const ipfsHash = response.data.Hash;
      console.log(`✅ File uploaded to IPFS: ${ipfsHash}`);
      return {
        success: true,
        hash: ipfsHash,
        gateway: `${IPFS_GATEWAY_URL}${ipfsHash}`,
      };
    }

    return {
      success: false,
      error: 'No IPFS hash in response',
    };
  } catch (error) {
    console.error('❌ IPFS Upload Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Upload JSON data to IPFS
const uploadJSONToIPFS = async (jsonData) => {
  try {
    const response = await axios.post(`${IPFS_API_URL}/add`, JSON.stringify(jsonData), {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    if (response.data && response.data.Hash) {
      const ipfsHash = response.data.Hash;
      console.log(`✅ JSON uploaded to IPFS: ${ipfsHash}`);
      return {
        success: true,
        hash: ipfsHash,
        gateway: `${IPFS_GATEWAY_URL}${ipfsHash}`,
      };
    }

    return {
      success: false,
      error: 'No IPFS hash in response',
    };
  } catch (error) {
    console.error('❌ IPFS Upload Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Retrieve file from IPFS
const getFromIPFS = async (ipfsHash) => {
  try {
    const response = await axios.get(`${IPFS_GATEWAY_URL}${ipfsHash}`, {
      timeout: 30000,
    });
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('❌ IPFS Retrieval Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Pin file to IPFS for persistence
const pinToIPFS = async (ipfsHash) => {
  try {
    await axios.post(`${IPFS_API_URL}/pin/add?arg=${ipfsHash}`, {}, {
      timeout: 30000,
    });
    console.log(`✅ File pinned to IPFS: ${ipfsHash}`);
    return {
      success: true,
      hash: ipfsHash,
    };
  } catch (error) {
    console.error('❌ IPFS Pin Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  uploadToIPFS,
  uploadJSONToIPFS,
  getFromIPFS,
  pinToIPFS,
};
