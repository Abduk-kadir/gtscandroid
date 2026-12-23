import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { router } from 'expo-router';
import { useEffect, useRef, useState } from "react";
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Loader from "../../components/loader";
import ToastMessage from '../../components/toastmessage';
import { registerForPushNotificationsAsync } from "../../services/notification";
import { getApiBaseURL } from "../../utils/baseUrl";


const COLORS = {
  accent: "#007aff",
  accentDark: "#0066d6",
  accentLight: "#5ac8fa",
  text: "#111114",
  textMuted: "#6b6b70",
  inputBg: "#f8fafc",
  border: "#e2e8f0",
  roleBg: "#dce3ef",
  roleBorder: "#94a3b8",
  roleInactiveText: "#1e293b",
};



const getStudentLabel = (student) => {
  if (!student) return "";
  return `${student.first_name}${student.class_name ? ` (${student.class_name})` : ""
    }`;
};

/** Single student from API: use list item or fallback to user_data. */




const Email = () => {
  
  const [loading,setLoading] = useState(false);
  const [errormessage,setErrorMessage ]=useState(null)
  const [success,setSuccess] = useState(false)
  const [token,setToken]=useState(null)
  

 

  

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userRole, setUserRole] = useState("Parent");
  const [supportContact, setSupportContact] = useState(null);
  const [showStudentSelection, setShowStudentSelection] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [multipleStudents,setmultipleStudents]=useState([])
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDropdownOpen, setStudentDropdownOpen] = useState(false);
  const [device_token,setDevice_token]=useState(null);
  const loginHandledRef = useRef(false);

  const selectedStudentLabel = getStudentLabel(selectedStudent);

  const goToOtpScreen = (regiId) => {
    console.log('reg _no in otto otp screen method',regiId)
    if (!regiId) {
      ToastMessage("error", "Student not found", "");
      return;
    }

    setShowStudentSelection(false);
    setStudentDropdownOpen(false);

    ToastMessage("success", "Login successful", "");

    router.push({
      pathname: "otp",
      params: {
        reg_no: String(regiId),
        email,
        password,
        userRole,
        device_token
      },
    });
  };

  const selectStudent = (student) => {
    if (!student) return;
    setSelectedStudent(student);
    setSelectedStudentId(student.reg_no ?? "");
  };

  const handleStudentContinue = async() => {
    console.log('selected student is:',selectedStudent)
    if (!selectedStudent?.reg_no) {
      ToastMessage("error", "Please select a student", "");
      return;
    }
    try{
    
    goToOtpScreen(selectedStudent.reg_no);
  }catch(error){
    console.log("error in multiple student seleection")
  }
  };
  

  const handleLoginSuccess = (data) => {
    const students = data;
    console.log('students is:',students)

    // More than one student → show modal, wait for Continue
    if (students.length > 1) {
      setShowStudentSelection(true);
      setmultipleStudents(students)
      selectStudent(students[0]);
      console.log("handleLoginSuccess → multiple students, reg_no:", students[0]?.reg_no);
      return;
    }

   
    goToOtpScreen(students[0]?.reg_no);
  };

  const handleSubmit = async () => {
    console.log("user role is:", userRole);
    setErrorMessage(null);
    setSuccess(false);

    if (userRole == "Parent") {
      
      try{
        setLoading(true);
      const apiBaseURL = await getApiBaseURL();
      const permanentRes = await axios.get(
        `${apiBaseURL}/api/parmanent-personal-information/email/${email}/password/${password}`
      );
      let permanentRecords = permanentRes.data?.data ?? [];
      handleLoginSuccess(permanentRecords)
      return;
    }
    catch(error){
      const apiError = error?.response?.data;
      const message =
        typeof apiError === "string"
          ? apiError
          : apiError?.message ?? error?.message ?? "Login failed";
      console.log("error is:", apiError ?? message);
      setSuccess(false);
      setErrorMessage(message);

    }
    finally{
      setLoading(false);
    }
    }
    else{
    try {
      setLoading(true);
      console.log("calling staff login API...");
      const apiBaseURL = await getApiBaseURL();
      const { data } = await axios.post(`${apiBaseURL}/api/staff/login`, {
        email,
        password,
        fcmToken: device_token,
      });
      console.log("login success:", data);
      setToken(data?.token ?? null);
      setSuccess(!!data?.success || !!data?.token);
      setErrorMessage(data?.success === false ? data?.message ?? "Login failed" : null);
    } catch (error) {
      const apiError = error?.response?.data;
      const message =
        typeof apiError === "string"
          ? apiError
          : apiError?.message ?? error?.message ?? "Login failed";
      console.log("error is:", apiError ?? message);
      setSuccess(false);
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }
  };

  useEffect(() => {
    const registerForPushNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      console.log('device token in login page:',token)
      setDevice_token(token);
    };
    registerForPushNotifications();
  }, []);

  /*
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const supportRes = await axios.get(
          `${baseURL}/mobile/MobileCommon/getSupportContactDetails`
        );

        const supportData = supportRes.data;
        if (supportData?.status && supportData?.support_contact_list?.length) {
          setSupportContact(supportData.support_contact_list[0]);
        }
      } catch (error) {
        console.error("Failed to load login data:", error?.message);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!success) return;

    loginHandledRef.current = true;
    handleLoginSuccess(loginData);
  }, [success]);
 */
 useEffect(()=>{
  console.log('in use effect')
  if(userRole=='Teacher'){
    ToastMessage("success", "Login successful", "");
    router.push({
      pathname: "otp",
      params: {
        email,
        password,
        userRole,
        device_token
      },
    });
  }

 },[success])
  return (
    <LinearGradient
      colors={["#dbeafe", "#eef2ff", "#f5f3ff"]}
      style={styles.container}
    >
      <StatusBar backgroundColor="#eef2ff" barStyle="dark-content" />
      <View style={styles.bgOrbTop} />
      <View style={styles.bgOrbBottom} />
      {loading ? (
        <Loader />
      ) : !showStudentSelection ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formCard}>
            <LinearGradient
              colors={["#007aff", "#5ac8fa", "#6366f1"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.topStripe}
            />
            <View style={styles.cardHeader}>
              <LinearGradient
                colors={["#007aff", "#5ac8fa"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logoBox}
              >
                <Ionicons name="business-outline" size={36} color="#ffffff" />
              </LinearGradient>
              <Text style={styles.badge}>Institute Portal</Text>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>
                Sign in to your school account
              </Text>
            </View>

            <Text style={styles.label}>Email/Mobile Number</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.accent}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.accent}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.accent}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Login As</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  userRole === "Parent" && styles.roleButtonActive,
                ]}
                onPress={() => setUserRole("Parent")}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.roleRadioOuter,
                    userRole === "Parent" && styles.roleRadioOuterActive,
                  ]}
                >
                  {userRole === "Parent" && <View style={styles.roleRadioInner} />}
                </View>
                <Ionicons
                  name="people-outline"
                  size={22}
                  color={userRole === "Parent" ? COLORS.accent : COLORS.roleInactiveText}
                />
                <Text
                  style={[
                    styles.roleText,
                    userRole === "Parent" && styles.roleTextActive,
                  ]}
                >
                  Parent
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  userRole === "Teacher" && styles.roleButtonActive,
                ]}
                onPress={() => setUserRole("Teacher")}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.roleRadioOuter,
                    userRole === "Teacher" && styles.roleRadioOuterActive,
                  ]}
                >
                  {userRole === "Teacher" && <View style={styles.roleRadioInner} />}
                </View>
                <Ionicons
                  name="easel-outline"
                  size={22}
                  color={userRole === "Teacher" ? COLORS.accent : COLORS.roleInactiveText}
                />
                <Text
                  style={[
                    styles.roleText,
                    userRole === "Teacher" && styles.roleTextActive,
                  ]}
                >
                  Teacher
                </Text>
              </TouchableOpacity>
            </View>

            {errormessage ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={18} color="#e53935" />
                <Text style={styles.errorText}>{errormessage}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={handleSubmit}
              activeOpacity={0.9}
              style={styles.buttonWrap}
            >
              <LinearGradient
                colors={["#007aff", "#0066d6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Sign In</Text>
                <Ionicons name="arrow-forward" size={20} color="#ffffff" />
              </LinearGradient>
            </TouchableOpacity>

            {supportContact && (
              <View style={styles.contactSection}>
                <View style={styles.contactHeader}>
                  <Ionicons name="headset-outline" size={20} color={COLORS.accent} />
                  <Text style={styles.contactTitle}>Contact Us</Text>
                </View>

                {supportContact.label ? (
                  <Text style={styles.contactStatement}>{supportContact.label}</Text>
                ) : null}

                {supportContact.mobile_number ? (
                  <TouchableOpacity
                    style={styles.contactNumberRow}
                    onPress={() =>
                      Linking.openURL(`tel:${supportContact.mobile_number}`)
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call-outline" size={18} color={COLORS.accent} />
                    <Text style={styles.contactNumber}>
                      {supportContact.mobile_number}
                    </Text>
                  </TouchableOpacity>
                ) : null}

                {supportContact.support_timing ? (
                  <View style={styles.contactTimingRow}>
                    <Ionicons name="time-outline" size={18} color="#6b7280" />
                    <Text style={styles.contactTiming}>
                      {supportContact.support_timing_label
                        ? `${supportContact.support_timing_label}: `
                        : ""}
                      {supportContact.support_timing}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        </ScrollView>
      ) : null}
     {
      <Modal
        visible={showStudentSelection}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStudentSelection(false)}
      >
        <View style={styles.studentModalOverlay}>
          <View style={styles.studentModalCard}>
            <LinearGradient
              colors={["#007aff", "#5ac8fa", "#6366f1"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.studentModalStripe}
            />

            <View style={styles.studentModalHeader}>
              <Text style={styles.studentModalTitle}>Select Student</Text>
            </View>

            <Text style={styles.label}>Student</Text>
            <TouchableOpacity
              style={[
                styles.dropdownTrigger,
                studentDropdownOpen && styles.dropdownTriggerOpen,
              ]}
              onPress={() => setStudentDropdownOpen(true)}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !selectedStudentLabel && styles.dropdownPlaceholder,
                ]}
              >
                {selectedStudentLabel || "Choose Student"}
              </Text>
              <Text style={styles.dropdownChevron}>▼</Text>
            </TouchableOpacity>

            <Modal
              visible={studentDropdownOpen}
              transparent
              animationType="fade"
              onRequestClose={() => setStudentDropdownOpen(false)}
            >
              <Pressable
                style={styles.dropdownOverlay}
                onPress={() => setStudentDropdownOpen(false)}
              >
                <Pressable style={styles.dropdownMenu} onPress={() => { }}>
                  <LinearGradient
                    colors={["#007aff", "#5ac8fa"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.dropdownMenuHeader}
                  >
                    <View style={styles.dropdownMenuHeaderContent}>
                      <View>
                        <Text style={styles.dropdownMenuTitle}>Select Student</Text>
                        <Text style={styles.dropdownMenuSubtitle}>
                          {multipleStudents.length} student
                          {multipleStudents.length === 1 ? "" : "s"} found
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.dropdownCloseBtn}
                        onPress={() => setStudentDropdownOpen(false)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.dropdownCloseText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>

                  <ScrollView
                    style={styles.dropdownList}
                    showsVerticalScrollIndicator={false}
                  >
                    {multipleStudents.map((student) => {
                      const isSelected = selectedStudentId === student.reg_no;
                      const studentLabel = `${student.first_name}${student.class_name ? ` (${student.class_name})` : ""
                        }`;
                      const initials = `${student.first_name?.[0] ?? ""}${student.last_name?.[0] ?? ""}`.toUpperCase();

                      return (
                        <TouchableOpacity
                          key={student.reg_no}
                          style={[
                            styles.dropdownItem,
                            isSelected && styles.dropdownItemSelected,
                          ]}
                          onPress={() => {
                            selectStudent(student);
                            setStudentDropdownOpen(false);
                          }}
                          activeOpacity={0.8}
                        >
                          {isSelected ? (
                            <LinearGradient
                              colors={["#007aff", "#5ac8fa"]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.studentAvatar}
                            >
                              <Text style={styles.studentAvatarText}>{initials || "?"}</Text>
                            </LinearGradient>
                          ) : (
                            <View style={styles.studentAvatarMuted}>
                              <Text style={styles.studentAvatarTextMuted}>{initials || "?"}</Text>
                            </View>
                          )}
                          <View style={styles.studentItemContent}>
                            <Text
                              style={[
                                styles.dropdownItemText,
                                isSelected && styles.dropdownItemTextSelected,
                              ]}
                            >
                              {studentLabel}
                            </Text>
                            <View style={styles.studentMetaRow}>
                              <Text
                                style={[
                                  styles.studentRegiId,
                                  isSelected && styles.studentRegiIdSelected,
                                ]}
                              >
                                ID: {student.reg_no}
                              </Text>
                            </View>
                          </View>
                          {isSelected ? (
                            <View style={styles.selectedBadge}>
                              <Text style={styles.selectedBadgeText}>✓</Text>
                            </View>
                          ) : null}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </Pressable>
              </Pressable>
            </Modal>

            <TouchableOpacity
              onPress={handleStudentContinue}
              activeOpacity={0.9}
              style={styles.buttonWrap}
            >
              <LinearGradient
                colors={["#007aff", "#0066d6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Continue</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
}
    </LinearGradient>
  );
};

const formCardShadow = Platform.select({
  web: { boxShadow: "0px 24px 60px rgba(15, 23, 42, 0.16)" },
  default: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.16,
    shadowRadius: 60,
    elevation: 8,
  },
});

const dropdownMenuShadow = Platform.select({
  web: { boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.15)" },
  default: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
});

const buttonShadow = Platform.select({
  web: { boxShadow: "0px 10px 28px rgba(0, 122, 255, 0.32)" },
  default: {
    shadowColor: "#007aff",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 28,
    elevation: 6,
  },
});

const logoShadow = Platform.select({
  web: { boxShadow: "0px 10px 28px rgba(0, 122, 255, 0.32)" },
  default: {
    shadowColor: "#007aff",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 28,
    elevation: 6,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bgOrbTop: {
    position: "absolute",
    width: 280,
    height: 280,
    top: -100,
    right: -80,
    borderRadius: 140,
    backgroundColor: "rgba(0, 122, 255, 0.12)",
  },
  bgOrbBottom: {
    position: "absolute",
    width: 240,
    height: 240,
    bottom: -80,
    left: -60,
    borderRadius: 120,
    backgroundColor: "rgba(99, 102, 241, 0.1)",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 22,
    overflow: "hidden",
    ...formCardShadow,
    borderWidth: 1,
    borderColor: "rgba(60, 60, 67, 0.12)",
  },
  topStripe: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  cardHeader: {
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 8,
  },
  logoBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    ...logoShadow,
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: COLORS.accent,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.18)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 10,
    overflow: "hidden",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.inputBg,
    marginBottom: 16,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    paddingVertical: 14,
  },
  eyeButton: {
    padding: 4,
  },
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  dropdownTriggerOpen: {
    borderColor: COLORS.accent,
    backgroundColor: "rgba(0, 122, 255, 0.04)",
  },
  dropdownChevron: {
    fontSize: 12,
    color: COLORS.accent,
    fontWeight: "700",
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: "500",
  },
  dropdownPlaceholder: {
    color: "#9ca3af",
    fontWeight: "400",
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  dropdownMenu: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    overflow: "hidden",
    maxHeight: 420,
    ...dropdownMenuShadow,
    borderWidth: 1,
    borderColor: "rgba(60, 60, 67, 0.12)",
  },
  dropdownMenuHeader: {
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  dropdownMenuHeaderContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  dropdownMenuTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  dropdownMenuSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 4,
  },
  dropdownCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownCloseText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 18,
  },
  dropdownList: {
    maxHeight: 320,
    paddingVertical: 6,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 10,
    marginVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "transparent",
  },
  dropdownItemSelected: {
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    borderColor: "rgba(0, 122, 255, 0.2)",
  },
  dropdownItemText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: "500",
  },
  dropdownItemTextSelected: {
    color: COLORS.accent,
    fontWeight: "700",
  },
  roleRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  roleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.roleBorder,
    backgroundColor: COLORS.roleBg,
    overflow: "hidden",
  },
  roleButtonActive: {
    borderColor: COLORS.accent,
    borderWidth: 2,
    backgroundColor: "#e8f2ff",
  },
  roleRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.roleBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  roleRadioOuterActive: {
    borderColor: COLORS.accent,
  },
  roleRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  roleText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.roleInactiveText,
  },
  roleTextActive: {
    color: COLORS.accent,
    fontWeight: "700",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorText: {
    flex: 1,
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonWrap: {
    marginTop: 20,
    borderRadius: 14,
    overflow: "hidden",
    ...buttonShadow,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  contactSection: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },
  contactStatement: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  contactNumberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.18)",
  },
  contactNumber: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.accent,
  },
  contactTimingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  contactTiming: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  studentModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  studentModalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 22,
    overflow: "hidden",
    ...formCardShadow,
    borderWidth: 1,
    borderColor: "rgba(60, 60, 67, 0.12)",
  },
  studentModalStripe: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  studentModalHeader: {
    alignItems: "center",
    marginBottom: 18,
    paddingTop: 6,
  },
  studentModalBadge: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: COLORS.accent,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.18)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
    overflow: "hidden",
  },
  studentModalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  studentModalSubtitle: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  studentSuccessBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.18)",
  },
  studentModalMessage: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    fontWeight: "500",
  },
  studentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  studentAvatarMuted: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  studentAvatarText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
  studentAvatarTextMuted: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textMuted,
  },
  studentMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  studentRegiIdSelected: {
    color: COLORS.accent,
    fontWeight: "600",
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedBadgeText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 16,
  },
  studentItemContent: {
    flex: 1,
    paddingRight: 8,
  },
  studentRegiId: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },
});

export default Email;
