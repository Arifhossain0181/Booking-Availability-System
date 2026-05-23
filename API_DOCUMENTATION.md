
API for organizations

POST = http://localhost:5000/api/organizations 
 

 {
  "name": "Tech Corp BD",
  "timezone": "Asia/Dhaka",
  "workingHours": {
    "start": "09:00",
    "end": "18:00",
    "days": [1, 2, 3, 4, 5]
  },
  "bookingPolicy": {
    "minDurationMinutes": 30,
    "maxDurationMinutes": 480,
    "maxAdvanceDays": 30
  }
}
{"success":true,"message":"Organization created","data":{"name":"Tech Corp BD","timezone":"Asia/Dhaka","workingHours":{"start":"09:00","end":"18:00","days":[1,2,3,4,5]},"bookingPolicy":{"minDurationMinutes":30,"maxDurationMinutes":480,"maxAdvanceBookingDays":30},"isActive":true,"_id":"6a11c8558d0f8cdd86f8a97a","createdAt":"2026-05-23T15:31:33.460Z","updatedAt":"2026-05-23T15:31:33.460Z","__v":0}}

API for REgister 

POST =http://localhost:5000/api/auth/register

{
  "name": "Arif",
  "email": "Arif@gmail.com",
  "password": "admin1234",
  "role": "ORG_ADMIN",
  "orgId": "6a11c8558d0f8cdd86f8a97a"
} 


{"success":true,"message":"User registered successfully","data":{"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDg4ZTcwYWYzODc2NmM2NjM5YTQiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsInJvbGUiOiJPUkdfQURNSU4iLCJpYXQiOjE3Nzk1NTQ0NTEsImV4cCI6MTc3OTU1NTM1MX0.vUOFgShrPlpH-b1ZBThNT7ce0MExXgHAptbEMeVYxMk","refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDg4ZTcwYWYzODc2NmM2NjM5YTQiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsImlhdCI6MTc3OTU1NDQ1MSwiZXhwIjoxNzgwMTU5MjUxfQ.WbFuIvEmoHvplby2gNtZUcME-GDxarD45glybS8jz8k","user":{"id":"6a11d88e70af38766c6639a4","name":"Arif","email":"arif@gmail.com","role":"ORG_ADMIN","orgId":"6a11c8558d0f8cdd86f8a97a"}}} 

EMPLYEE
{
  "name": "Employee",
  "email": "Arif@techcorp.com",
  "password": "arif1234",
  "role": "EMPLOYEE",
  "orgId": "6a11c8558d0f8cdd86f8a97a"
}
{"success":true,"message":"User registered successfully","data":{"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDliNDcwYWYzODc2NmM2NjM5YTUiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsInJvbGUiOiJFTVBMT1lFRSIsImlhdCI6MTc3OTU1NDc0MCwiZXhwIjoxNzc5NTU1NjQwfQ.Y_ONOD1ZViWD0dphlLkBW4pfXPutavtadOmbdGnWvr4","refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDliNDcwYWYzODc2NmM2NjM5YTUiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsImlhdCI6MTc3OTU1NDc0MCwiZXhwIjoxNzgwMTU5NTQwfQ.boWPQ960suomtRnn0Rf0TiwoknnlYOVFAwPrRgnRuxI","user":{"id":"6a11d9b470af38766c6639a5","name":"Employee","email":"arif@techcorp.com","role":"EMPLOYEE","orgId":"6a11c8558d0f8cdd86f8a97a"}}}


API for login 
POST =http://localhost:5000/api/auth/login

{
 "email": "Arif@gmail.com",
  "password": "admin1234"
} 
{
   "email": "Arif@techcorp.com",
  "password": "arif1234"
}

{"success":true,"message":"Login successful","data":{"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDliNDcwYWYzODc2NmM2NjM5YTUiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsInJvbGUiOiJFTVBMT1lFRSIsImlhdCI6MTc3OTU1NDgwNSwiZXhwIjoxNzc5NTU1NzA1fQ.a2HSyUCer4Y5I1czmhyAdY4O4FYBd1eK7NEZb60stAA","refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTExZDliNDcwYWYzODc2NmM2NjM5YTUiLCJvcmdJZCI6IjZhMTFjODU1OGQwZjhjZGQ4NmY4YTk3YSIsImlhdCI6MTc3OTU1NDgwNSwiZXhwIjoxNzgwMTU5NjA1fQ.1LaJaGpxDdJWGjSzG3tJsJcCekO_RPseMDCGrAeEg9g","user":{"id":"6a11d9b470af38766c6639a5","name":"Employee","email":"arif@techcorp.com","role":"EMPLOYEE","orgId":"6a11c8558d0f8cdd86f8a97a"}}} 



API for get me— Get My Organization

API=http://localhost:5000/api/organizations/me 

{"success":true,"message":"Success","data":{"workingHours":{"start":"09:00","end":"18:00","days":[1,2,3,4,5]},"bookingPolicy":{"minDurationMinutes":30,"maxDurationMinutes":480,"maxAdvanceBookingDays":30},"_id":"6a11c8558d0f8cdd86f8a97a","name":"Tech Corp BD","timezone":"Asia/Dhaka","isActive":true,"createdAt":"2026-05-23T15:31:33.460Z","updatedAt":"2026-05-23T15:31:33.460Z","__v":0}} 


API  Create Resource (Admin only)
API =http://localhost:5000/api/resources

{"success":true,"message":"Resource created successfully","data":{"name":"Conference Room C","type":"MEETING_ROOM","orgId":"6a11c8558d0f8cdd86f8a97a","bufferMinutes":15,"isActive":true,"_id":"6a11daf470af38766c6639a6","createdAt":"2026-05-23T16:51:00.301Z","updatedAt":"2026-05-23T16:51:00.301Z","__v":0}} 

Get all resourse 
GET =http://localhost:5000/api/resources 



API for Check Availability

http://localhost:5000/api/bookings/availability?resourceId=6a11df74771a56f0fec88fb2&date=2026-06-25&durationMinutes=60 


{"success":true,"message":"Success","data":{"date":"2026-06-25","resourceId":"6a11df74771a56f0fec88fb2","slots":[{"startTime":"2026-06-25T09:00:00.000+06:00","endTime":"2026-06-25T10:00:00.000+06:00"},{"startTime":"2026-06-25T09:30:00.000+06:00","endTime":"2026-06-25T10:30:00.000+06:00"},{"startTime":"2026-06-25T10:00:00.000+06:00","endTime":"2026-06-25T11:00:00.000+06:00"},{"startTime":"2026-06-25T10:30:00.000+06:00","endTime":"2026-06-25T11:30:00.000+06:00"},{"startTime":"2026-06-25T11:00:00.000+06:00","endTime":"2026-06-25T12:00:00.000+06:00"},{"startTime":"2026-06-25T11:30:00.000+06:00","endTime":"2026-06-25T12:30:00.000+06:00"},{"startTime":"2026-06-25T12:00:00.000+06:00","endTime":"2026-06-25T13:00:00.000+06:00"},{"startTime":"2026-06-25T12:30:00.000+06:00","endTime":"2026-06-25T13:30:00.000+06:00"},{"startTime":"2026-06-25T13:00:00.000+06:00","endTime":"2026-06-25T14:00:00.000+06:00"},{"startTime":"2026-06-25T13:30:00.000+06:00","endTime":"2026-06-25T14:30:00.000+06:00"},{"startTime":"2026-06-25T14:00:00.000+06:00","endTime":"2026-06-25T15:00:00.000+06:00"},{"startTime":"2026-06-25T14:30:00.000+06:00","endTime":"2026-06-25T15:30:00.000+06:00"},{"startTime":"2026-06-25T15:00:00.000+06:00","endTime":"2026-06-25T16:00:00.000+06:00"},{"startTime":"2026-06-25T15:30:00.000+06:00","endTime":"2026-06-25T16:30:00.000+06:00"},{"startTime":"2026-06-25T16:00:00.000+06:00","endTime":"2026-06-25T17:00:00.000+06:00"},{"startTime":"2026-06-25T16:30:00.000+06:00","endTime":"2026-06-25T17:30:00.000+06:00"},{"startTime":"2026-06-25T17:00:00.000+06:00","endTime":"2026-06-25T18:00:00.000+06:00"}],"totalSlots":17}}