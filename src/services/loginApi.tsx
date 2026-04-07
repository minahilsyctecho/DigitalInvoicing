// api.ts
import axios from 'axios';
import config from '../config';

const axiosInstance = axios.create(config);

export const fetchFinancialYears = async (): Promise<{ id: string; financialYear: string }[]> => {
  const response = await axiosInstance.get('Login/GetFinancialYears');
  return response.data;
};

export const fetchCompanies = async (): Promise<{ id: string; site: string }[]> => {
  const response = await axiosInstance.get('Login/GetAllSites');
  return response.data;
};

export const authLogin = async (
    userId: string,
    password: string,
    site: string,
    financialYear: string
  ): Promise<any> => {
    const response = await axios.post(`${config.baseURL}Login/AuthLogin?userId=${userId}&password=${password}&company=${site}&financialYear=${financialYear}`);
    return response;
  };
  
