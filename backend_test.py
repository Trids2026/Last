import requests
import sys
import json
from datetime import datetime

class WindsAPITester:
    def __init__(self, base_url="https://skill-photography.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_health_endpoints(self):
        """Test health check endpoints"""
        print("\n" + "="*50)
        print("TESTING HEALTH ENDPOINTS")
        print("="*50)
        
        # Test root endpoint
        self.run_test("Root Health Check", "GET", "", 200)
        
        # Test health endpoint
        self.run_test("Health Check", "GET", "health", 200)

    def test_stats_endpoints(self):
        """Test stats endpoints"""
        print("\n" + "="*50)
        print("TESTING STATS ENDPOINTS")
        print("="*50)
        
        # Test public stats
        success, response = self.run_test("Public Stats", "GET", "stats", 200)
        if success:
            required_fields = ['total_applications', 'approved_graduates', 'training_programs', 'partner_organizations', 'states_reached']
            for field in required_fields:
                if field in response:
                    print(f"   ✅ {field}: {response[field]}")
                else:
                    print(f"   ❌ Missing field: {field}")

    def test_application_endpoints(self):
        """Test application endpoints"""
        print("\n" + "="*50)
        print("TESTING APPLICATION ENDPOINTS")
        print("="*50)
        
        # Test application submission with valid data including Photography skill
        valid_app_data = {
            "full_name": "Test User",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@example.com",
            "phone": "08012345678",
            "age": 25,
            "location": "Lagos",
            "state": "Lagos",
            "skill_interest": "photography",  # Testing new Photography skill
            "employment_status": "applicant",
            "education_level": "documented",
            "motivation": "I want to learn photography skills to improve my career prospects and contribute to my community development through visual storytelling.",
            "documents": {
                "birth_certificate": {"id": "test_doc_1", "name": "birth_cert.pdf", "path": "/test/path1"},
                "education_certificate": {"id": "test_doc_2", "name": "edu_cert.pdf", "path": "/test/path2"},
                "passport_photo": {"id": "test_doc_3", "name": "photo.jpg", "path": "/test/path3"}
            },
            "screening_answers": [
                {"question_id": 1, "question": "How do you handle challenges?", "answer": "I analyze and find solutions"},
                {"question_id": 2, "question": "What motivates you?", "answer": "Personal growth"}
            ],
            "video_link": ""  # Video link optional since step is hidden
        }
        
        success, response = self.run_test(
            "Submit Valid Application",
            "POST",
            "applications",
            201,
            data=valid_app_data
        )
        
        app_id = response.get('id') if success else None
        
        # Test application with invalid age (under 18)
        invalid_app_data = valid_app_data.copy()
        invalid_app_data['age'] = 17
        invalid_app_data['email'] = f"test_invalid_{datetime.now().strftime('%H%M%S')}@example.com"
        
        self.run_test(
            "Submit Application - Age Under 18",
            "POST",
            "applications",
            422,  # Validation error
            data=invalid_app_data
        )
        
        # Test application with invalid age (over 35)
        invalid_app_data['age'] = 36
        invalid_app_data['email'] = f"test_invalid2_{datetime.now().strftime('%H%M%S')}@example.com"
        
        self.run_test(
            "Submit Application - Age Over 35",
            "POST",
            "applications",
            422,  # Validation error
            data=invalid_app_data
        )
        
        # Test duplicate email
        self.run_test(
            "Submit Duplicate Application",
            "POST",
            "applications",
            400,
            data=valid_app_data
        )
        
        return app_id

    def test_contact_endpoint(self):
        """Test contact form endpoint"""
        print("\n" + "="*50)
        print("TESTING CONTACT ENDPOINT")
        print("="*50)
        
        contact_data = {
            "name": "Test Contact",
            "email": f"contact_{datetime.now().strftime('%H%M%S')}@example.com",
            "subject": "Test Subject",
            "message": "This is a test message for the contact form functionality."
        }
        
        self.run_test(
            "Submit Contact Form",
            "POST",
            "contact",
            201,
            data=contact_data
        )

    def test_newsletter_endpoint(self):
        """Test newsletter subscription"""
        print("\n" + "="*50)
        print("TESTING NEWSLETTER ENDPOINT")
        print("="*50)
        
        newsletter_data = {
            "email": f"newsletter_{datetime.now().strftime('%H%M%S')}@example.com"
        }
        
        self.run_test(
            "Newsletter Subscription",
            "POST",
            "newsletter",
            201,
            data=newsletter_data
        )
        
        # Test duplicate subscription
        self.run_test(
            "Duplicate Newsletter Subscription",
            "POST",
            "newsletter",
            400,
            data=newsletter_data
        )

    def test_blog_endpoints(self):
        """Test blog endpoints"""
        print("\n" + "="*50)
        print("TESTING BLOG ENDPOINTS")
        print("="*50)
        
        # Test get blog posts
        self.run_test("Get Blog Posts", "GET", "blog", 200)
        
        # Test get blog posts with category filter
        self.run_test("Get Blog Posts - Impact Category", "GET", "blog?category=impact", 200)

    def test_admin_endpoints_without_auth(self):
        """Test admin endpoints without authentication (should fail)"""
        print("\n" + "="*50)
        print("TESTING ADMIN ENDPOINTS (WITHOUT AUTH)")
        print("="*50)
        
        # These should all return 401 Unauthorized
        self.run_test("Get Applications (No Auth)", "GET", "applications", 401)
        self.run_test("Get Admin Stats (No Auth)", "GET", "admin/stats", 401)
        self.run_test("Get Contacts (No Auth)", "GET", "contacts", 401)

def main():
    print("🚀 Starting WINDS API Testing...")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Setup
    tester = WindsAPITester()
    
    # Run all tests
    try:
        tester.test_health_endpoints()
        tester.test_stats_endpoints()
        app_id = tester.test_application_endpoints()
        tester.test_contact_endpoint()
        tester.test_newsletter_endpoint()
        tester.test_blog_endpoints()
        tester.test_admin_endpoints_without_auth()
        
    except Exception as e:
        print(f"\n❌ Test suite failed with error: {str(e)}")
        return 1

    # Print results
    print("\n" + "="*60)
    print("📊 TEST RESULTS SUMMARY")
    print("="*60)
    print(f"✅ Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"❌ Tests failed: {len(tester.failed_tests)}")
    
    if tester.failed_tests:
        print("\n🔍 FAILED TESTS DETAILS:")
        for i, test in enumerate(tester.failed_tests, 1):
            print(f"\n{i}. {test['name']}")
            if 'error' in test:
                print(f"   Error: {test['error']}")
            else:
                print(f"   Expected: {test['expected']}, Got: {test['actual']}")
                print(f"   Response: {test['response']}")
    
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())