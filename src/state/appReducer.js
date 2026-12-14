export function appReducer(state, action) {
  switch (action.type) {
    case "REPLACE_STATE":
      return action.state;
    case "SET_ACTIVE_MEMBER":
      return { ...state, activeMemberId: action.memberId };
    default:
      return state;
  }
}