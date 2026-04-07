import axios from 'axios';
import config from './config';

export const getUserStatus = async (type: string) => {
  try {

    const userId = sessionStorage.getItem("userId");
    console.log("Session userId:", userId);

    if (!userId) {
      console.log("No userId in session storage.");
      return;
    }

    const URL = `${config.baseURL}Login/GetUsersData?type=${type}&userId=${userId}`;
    const response = await axios.get(URL);

    if (response.status === 200 && response.data.message=="User found") {
      console.log("User status data:", response.data);
      return response.data;
    }
    if (response.status === 200 && response.data.message =="User Logout successfully") {
      console.log("User status data: Logout", response.data);
      sessionStorage.clear();
      window.location.reload();
      return response.data;
    }
   
  } catch (err) {
    console.error("Error in getUserStatus", err);
  }
};
