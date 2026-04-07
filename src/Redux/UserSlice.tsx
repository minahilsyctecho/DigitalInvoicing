import config from "@/config";
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

// 1. Define the shape of a single right (Standardized name)
export interface UserRight {
  menuName: string;
  visibility: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

// 2. Define the state to hold an ARRAY
interface UserState {
  data: UserRight[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: UserState = {
  data: [],
  status: "idle",
  error: null,
};

interface FetchUserDataArgs {
  userId: string;
  userLevel: string;
}

interface MenuItem {
  id: number;
  menuName: string;
  softwareName: string;
}

interface MenuItemWithRights extends MenuItem {
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

// 3. Updated Thunk: Return type is now UserRight[] (an array)
export const fetchUserData = createAsyncThunk<
  UserRight[], // Return type: Array of rights
  FetchUserDataArgs, // Argument type: userId
  { rejectValue: string }
>("user/fetchUserData", async ({ userId, userLevel }, thunkAPI) => {
  try {
    // console.log("User id from userslice----",userLevel)
    const auth = JSON.parse(localStorage.getItem("auth"));
    if (auth.userLevel === "Admin" || auth.userLevel === "A") {
      const URL = `${config.baseURL}UserRights/AllMenusList`;
      const response = await axios.get<MenuItem[]>(URL);

      const modifiedArray: MenuItemWithRights[] = response.data.map((item) => ({
        ...item,
        canAdd: true,
        canEdit: true,
        canDelete: true,
      }));

      return modifiedArray;
    } else 
        {
      // AllMenusList

      const response = await axios.get(
        `${config.baseURL}UserRights/GetUserRightsList`,
        {
          params: { userId: userId },
        },
      );
      // Ensure we return the data which is the list from your C# API
      return response.data;
    }
  } catch (error: any) {
    return thunkAPI.rejectWithValue(error.response?.data || error.message);
  }
});

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      // FIX: Use empty array [] instead of null to match the type
      state.data = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserData.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchUserData.fulfilled,
        (state, action: PayloadAction<UserRight[]>) => {
          state.status = "succeeded";
          // TypeScript now knows action.payload is UserRight[]
          state.data = action.payload;
        },
      )
      .addCase(fetchUserData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to fetch user";
      });
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
