import axios from 'axios';

const API_BASE_URL = '/api';

export const getDefaultConfig = async () => {
  const response = await axios.get(`${API_BASE_URL}/config`);
  return response.data;
};

export const runSimulation = async (config) => {
  const response = await axios.post(`${API_BASE_URL}/simulate`, config);
  return response.data;
};

export const stopSimulation = async () => {
  const response = await axios.post(`${API_BASE_URL}/stop`);
  return response.data;
};
