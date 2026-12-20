export const initialState = {
  user: null, // temp user (phone, id)
  isAuthenticated: false,
  otpRequired: false,
  hasCheckedAuth: false,
};

export const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload,
        otpRequired: true,
      };

    case "OTP_SUCCESS":
      return {
        ...state,
        isAuthenticated: true,
        hasCheckedAuth: true,
        otpRequired: false,
      };
    case "UPDATE_USER":
      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload,
        },
      };

    case "SET_USER":
      // Profile refresh / initial session check: the user is fully signed in.
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        hasCheckedAuth: true,
        otpRequired: false,
      };

    case "GUEST_LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        hasCheckedAuth: true,
        otpRequired: false,
      };
    case "AUTH_CHECKED":
      return {
        ...state,
        hasCheckedAuth: true,
      };
    case "LOGOUT":
      // hasCheckedAuth stays true so guards immediately redirect to /login
      // instead of rendering a blank screen.
      return { ...initialState, hasCheckedAuth: true };

    default:
      return state;
  }
};

