import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { getWebAppBaseURL } from "../../utils/baseUrl";

const buildWebAppUrl = ({
  email,
  password,
  userRole,
  reg_no,
  device_token,
  webAppBaseURL
}) => {
 



    if(userRole=='Teacher'){
     
      return (
        `${webAppBaseURL}` +
        `?email=${email}` +
        `&password=${password}` +
        `&fcmToken=${device_token ?? ""}`+
        `&userRole=${userRole}` 
      );
    }
    else{
      return (
        `${webAppBaseURL}` +
        `?email=${email}` +
        `&password=${password}` +
        `&fcmToken=${device_token ?? ""}`+
        `&userRole=${userRole}`+
        `&reg_no=${reg_no}`


      );

    }

 
};

const Otp = () => {
  const { reg_no, email, password, userRole, device_token } =
    useLocalSearchParams();
    console.log('device_token in otp scree is:',device_token)

  useEffect(() => {
    const openWebApp = async () => {
      const webAppBaseURL = await getWebAppBaseURL();
      const webUrl = buildWebAppUrl({
        email,
        password,
        userRole,
        reg_no,
        device_token,
        webAppBaseURL
      });

      console.log("OTP webUrl:", webUrl);

      await AsyncStorage.setItem("webAppUrl", webUrl);

      router.dismissAll();
      router.replace({ pathname: "WebAppScreen" });
    };

    openWebApp();
  }, [reg_no, email, password, userRole, device_token]);

  return null;
};

export default Otp;
