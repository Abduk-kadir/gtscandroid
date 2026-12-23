import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import axios from "axios";

import { getApiBaseURL } from "../../../utils/baseUrl";

const initialState = {

  emailLoading: false,

  emailError: null,

  token: null,

  verifyLoading: false,

  verifyError: null,

  verifyData: null,

};

export const enterEmailAction = createAsyncThunk(

  "/email/enter",

  async (

    { username, password, account_type, device_token='Test'},
   
    { rejectWithValue },

  ) => {
    try {
      //console.log('user name is:',username)
      //console.log('password is:',password)
      //console.log('usertype in email slice  is:',account_type)
      //console.log('device_token in email slice is:',device_token)
      
      const apiBaseURL = await getApiBaseURL();
      let {data}=await axios.post(`${apiBaseURL}/api/staff/login`,{email:username,password:password,fcmToken:device_token})
      
     
      //console.log("successfully login :", data);
      await AsyncStorage.setItem("user", JSON.stringify(data));
      return data;

    } catch (err) {

      console.log("error is:", err?.response?.data ?? err?.message);

      return rejectWithValue(err?.response?.data);

    }

  },

);



export const emailVerifyAction = createAsyncThunk(

  "/email/verify",

  async ({ email, otp }, { rejectWithValue, getState, dispatch }) => {

    try {

      console.log("verify otp action is called");

      const apiBaseURL = await getApiBaseURL();
      const { data } = await axios.post(`${apiBaseURL}/api/verifyuser`, {

        email,

        otp,

      });



      console.log("data in sending otp *****:", data);

      return data;

    } catch (err) {

      console.log(err.response.data);

      return rejectWithValue(err?.response?.data);

    }

  },

);



const emailSlice = createSlice({

  name: "email",

  initialState,

  reducers: {
    resetLoginState: () => initialState,
  },

  extraReducers: (builder) => {

    builder.addCase(enterEmailAction.pending, (state, action) => {

      state.emailLoading = true;

    });



    builder.addCase(enterEmailAction.fulfilled, (state, action) => {

      state.token = action.payload.token;

      state.emailLoading = false;

      state.emailError = null;

    });



    builder.addCase(enterEmailAction.rejected, (state, action) => {
     // console.log('error meesage in rejected statae',action.payload.message)
      state.emailError = action.payload.message;

      state.emailLoading = false;

    });



    builder.addCase(emailVerifyAction.pending, (state, action) => {

      state.verifyLoading = true;

    });



    builder.addCase(emailVerifyAction.fulfilled, (state, action) => {

      state.verifyData = action.payload;

      state.verifyLoading = false;

      state.verifyError = null;

    });



    builder.addCase(emailVerifyAction.rejected, (state, action) => {

      state.verifyError = action.payload;

      state.verifyLoading = false;

    });

  },

});



//generate reducer

const emailReducer = emailSlice.reducer;

export const { resetLoginState } = emailSlice.actions;

export default emailReducer;

