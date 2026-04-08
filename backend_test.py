#!/usr/bin/env python3
import requests
import sys
import json
from datetime import datetime

class CareerConnectAPITester:
    def __init__(self, base_url="https://job-track-system.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.users = {}
        self.authenticated_sessions = {}
        
    def log(self, message):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")
        
    def run_test(self, name, method, endpoint, expected_status, data=None, auth_user=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        # Use appropriate session for auth
        session = self.authenticated_sessions.get(auth_user, self.session) if auth_user else self.session

        self.tests_run += 1
        self.log(f"🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = session.get(url, headers=headers)
            elif method == 'POST':
                response = session.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = session.put(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ {name} - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log(f"❌ {name} - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    self.log(f"   Error: {error_detail}")
                except:
                    self.log(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log(f"❌ {name} - Error: {str(e)}")
            return False, {}

    def login_user(self, role, email, password):
        """Login user and store authenticated session"""
        session = requests.Session()
        url = f"{self.base_url}/auth/login"
        
        response = session.post(url, json={"email": email, "password": password})
        if response.status_code == 200:
            self.authenticated_sessions[role] = session
            self.users[role] = response.json()
            return True, response.json()
        return False, {}

    def test_auth_flow(self):
        """Test authentication for all roles"""
        self.log("\n=== TESTING AUTHENTICATION ===")
        
        # Test admin login
        success, response = self.login_user("admin", "admin@careerconnect.com", "admin123")
        if success:
            self.log(f"✅ Admin Login - {response.get('name')} - Role: {response.get('role')}")
        else:
            self.log("❌ Admin Login failed")
        
        # Test student login
        success, response = self.login_user("student", "student1@test.com", "password123")
        if success:
            self.log(f"✅ Student Login - {response.get('name')} - Role: {response.get('role')}")
        else:
            self.log("❌ Student Login failed")
            
        # Test employer login
        success, response = self.login_user("employer", "employer1@test.com", "password123")
        if success:
            self.log(f"✅ Employer Login - {response.get('name')} - Role: {response.get('role')}")
        else:
            self.log("❌ Employer Login failed")
            
        # Test placement officer login
        success, response = self.login_user("officer", "officer1@test.com", "password123")
        if success:
            self.log(f"✅ Officer Login - {response.get('name')} - Role: {response.get('role')}")
        else:
            self.log("❌ Officer Login failed")
            
        # Test invalid login
        self.run_test(
            "Invalid Login",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@test.com", "password": "wrong"}
        )
        
        return len(self.users) >= 3  # At least admin, student, employer should work

    def test_jobs_api(self):
        """Test job-related endpoints"""
        self.log("\n=== TESTING JOBS API ===")
        
        # Get all jobs (public)
        success, jobs = self.run_test(
            "Get All Jobs",
            "GET",
            "jobs",
            200
        )
        if success:
            self.log(f"Found {len(jobs)} jobs")
            
        # Test job creation by employer (with auth)
        job_data = {
            "title": "Test Software Engineer",
            "company": "Test Company",
            "location": "Test City", 
            "salary": "₹10-15 LPA",
            "description": "Test job description",
            "requirements": "Python, React"
        }
        
        success, new_job = self.run_test(
            "Create Job (Employer)",
            "POST",
            "jobs",
            201,
            data=job_data,
            auth_user="employer"
        )
        
        if success:
            self.log(f"Created job: {new_job.get('title')}")
            
            # Test get specific job
            job_id = new_job.get('id')
            if job_id:
                self.run_test(
                    "Get Specific Job",
                    "GET", 
                    f"jobs/{job_id}",
                    200
                )
        
        # Test job creation by student (should fail)
        self.run_test(
            "Create Job (Student - Should Fail)",
            "POST",
            "jobs",
            403,
            data=job_data,
            auth_user="student"
        )

    def test_applications_api(self):
        """Test application endpoints"""
        self.log("\n=== TESTING APPLICATIONS API ===")
        
        # Get applications as student
        success, apps = self.run_test(
            "Get Applications (Student)",
            "GET",
            "applications",
            200,
            auth_user="student"
        )
        if success:
            self.log(f"Student has {len(apps)} applications")
        
        # Get applications as employer
        success, apps = self.run_test(
            "Get Applications (Employer)",
            "GET",
            "applications", 
            200,
            auth_user="employer"
        )
        if success:
            self.log(f"Employer has {len(apps)} applications")
            
        # Test application creation (student applying to job)
        # First get a job ID
        success, jobs = self.run_test(
            "Get Jobs for Application",
            "GET",
            "jobs",
            200
        )
        
        if success and jobs:
            job_id = jobs[0].get('id')
            if job_id:
                success, app = self.run_test(
                    "Apply to Job (Student)",
                    "POST",
                    "applications",
                    200,
                    data={"job_id": job_id},
                    auth_user="student"
                )
                if success:
                    self.log(f"Application created: {app.get('id')}")

    def test_users_api(self):
        """Test user management endpoints"""
        self.log("\n=== TESTING USERS API ===")
        
        # Get users as admin
        success, users = self.run_test(
            "Get Users (Admin)",
            "GET",
            "users",
            200,
            auth_user="admin"
        )
        if success:
            self.log(f"Found {len(users)} users")
            
        # Test role update as admin
        if success and users:
            # Find a student to update
            student_user = next((u for u in users if u.get('role') == 'student'), None)
            if student_user:
                user_id = student_user.get('id')
                if user_id:
                    self.run_test(
                        "Update User Role (Admin)",
                        "PUT",
                        f"users/{user_id}/role",
                        200,
                        data={"role": "employer"},
                        auth_user="admin"
                    )
        
        # Get users as non-admin (should fail)
        self.run_test(
            "Get Users (Student - Should Fail)",
            "GET",
            "users",
            403,
            auth_user="student"
        )

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        self.log("\n=== TESTING DASHBOARD STATS ===")
        
        # Test dashboard stats for each role
        for role in ["admin", "student", "employer", "officer"]:
            if role in self.authenticated_sessions:
                success, stats = self.run_test(
                    f"Get Dashboard Stats ({role.title()})",
                    "GET",
                    "stats/dashboard",
                    200,
                    auth_user=role
                )
                if success:
                    self.log(f"{role.title()} stats: {list(stats.keys())}")

    def test_registration(self):
        """Test user registration"""
        self.log("\n=== TESTING REGISTRATION ===")
        
        # Test new user registration
        timestamp = datetime.now().strftime("%H%M%S")
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={
                "name": f"Test User {timestamp}",
                "email": f"testuser{timestamp}@test.com", 
                "password": "testpass123"
            }
        )
        
        if success:
            self.log(f"Registered user: {response.get('name')} - Role: {response.get('role')}")
            
        # Test duplicate email registration
        self.run_test(
            "Duplicate Email Registration",
            "POST",
            "auth/register", 
            400,
            data={
                "name": "Duplicate User",
                "email": "admin@careerconnect.com",  # Admin email already exists
                "password": "testpass123"
            }
        )

    def run_all_tests(self):
        """Run comprehensive API tests"""
        self.log("🚀 Starting Career Connect API Tests")
        self.log(f"Testing against: {self.base_url}")
        
        # Test authentication first
        auth_success = self.test_auth_flow()
        
        if not auth_success:
            self.log("⚠️  WARNING: Authentication failed, skipping authenticated tests")
            return False
        
        # Test registration
        self.test_registration()
        
        # Test other endpoints with authentication
        self.test_jobs_api()
        self.test_applications_api() 
        self.test_users_api()
        self.test_dashboard_stats()
        
        # Print summary
        self.log(f"\n📊 TEST SUMMARY")
        self.log(f"Tests run: {self.tests_run}")
        self.log(f"Tests passed: {self.tests_passed}")
        self.log(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed >= (self.tests_run * 0.8)  # 80% success rate

def main():
    tester = CareerConnectAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())