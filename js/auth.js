// Authentication helper
const AuthManager = {
  // Check if user is logged in
  async isAuthenticated() {
    const { data: { user } } = await supabaseClient.auth.getUser();
    return user !== null;
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user } } = await supabaseClient.auth.getUser();
    return user;
  },

  // Logout
  async logout() {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
  },

  // Redirect to login if not authenticated
  async redirectIfNotAuthenticated() {
    const isAuth = await this.isAuthenticated();
    if (!isAuth) {
      window.location.href = 'login.html';
    }
  }
};

// On page load, check authentication
document.addEventListener('DOMContentLoaded', async () => {
  await AuthManager.redirectIfNotAuthenticated();
});
