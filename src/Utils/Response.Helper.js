function success(data) {
  return { success: data };
}

function error(code, message, details = null) {
  return { error: { code, message, details } };
}

module.exports = {
  success,
  error
};
