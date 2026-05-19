import {Component} from 'react'
import Cookies from 'js-cookie'
import {Link} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import {BsSearch, BsBriefcaseFill} from 'react-icons/bs'
import {FaStar} from 'react-icons/fa'
import {ImLocation} from 'react-icons/im'
import Header from '../Header'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

const jobType = [
  {
    id: 1,
    value: 'FULLTIME',
    name: 'Full Time',
  },
  {
    id: 2,
    value: 'PARTTIME',
    name: 'Part Time',
  },
  {
    id: 3,
    value: 'FREELANCE',
    name: 'Freelance',
  },
  {
    id: 4,
    value: 'INTERNSHIP',
    name: 'Internship',
  },
]

const salaryPackage = [
  {
    id: 1,
    salary: 1000000,
    details: '10 LPA and above',
  },
  {
    id: 2,
    salary: 2000000,
    details: '20 LPA and above',
  },
  {
    id: 3,
    salary: 3000000,
    details: '30 LPA and above',
  },
  {
    id: 4,
    salary: 4000000,
    details: '40 LPA and above',
  },
]

class Job extends Component {
  state = {
    userProfileData: {},
    profileApiStatus: apiStatusConstants.initial,
    jobsApiStatus: apiStatusConstants.initial,
    radioInputValue: '',
    checkBoxInputValue: [],
    searchInput: '',
    jobData: [],
  }

  componentDidMount() {
    this.getProfileData()
    this.getJobsData()
  }

  // ---------- Filter Handlers ----------
  onChangeJobType = event => {
    const {value, checked} = event.target
    this.setState(prevState => {
      const {checkBoxInputValue = []} = prevState
      if (checked) {
        return {checkBoxInputValue: [...checkBoxInputValue, value]}
      }
      return {
        checkBoxInputValue: checkBoxInputValue.filter(item => item !== value),
      }
    }, this.getJobsData)
  }

  onSalaryChange = event => {
    this.setState({radioInputValue: event.target.value}, this.getJobsData)
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onSearchKeyDown = event => {
    if (event.key === 'Enter') {
      this.getJobsData()
    }
  }

  // ---------- API Calls ----------
  getProfileData = async () => {
    this.setState({profileApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/profile'
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }
    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const profileData = {
        profileName: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }
      this.setState({
        userProfileData: profileData,
        profileApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({profileApiStatus: apiStatusConstants.failure})
    }
  }

  getJobsData = async () => {
    this.setState({jobsApiStatus: apiStatusConstants.inProgress})

    const {radioInputValue, searchInput, checkBoxInputValue} = this.state
    const jwtToken = Cookies.get('jwt_token')

    const employmentTypesQuery = checkBoxInputValue.join(',')
    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypesQuery}&minimum_package=${radioInputValue}&search=${searchInput}`

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const updatedJobsData = (data.jobs || []).map(each => ({
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        id: each.id,
        jobDescription: each.job_description,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
        rating: each.rating,
        title: each.title,
      }))
      this.setState({
        jobData: updatedJobsData,
        jobsApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({jobsApiStatus: apiStatusConstants.failure})
    }
  }

  renderJobData = () => {
    const {jobsApiStatus, jobData} = this.state

    switch (jobsApiStatus) {
      case apiStatusConstants.success:
        if (jobData.length === 0) {
          return (
            <div className="no-jobs-view">
              <img
                src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
                alt="no jobs"
              />
              <h1>No Jobs Found</h1>
              <p>We could not find any jobs. Try other filters</p>
            </div>
          )
        }
        return (
          <ul>
            {jobData.map(each => (
              <li key={each.id} className="job-card">
                <Link to={`/jobs/${each.id}`} className="item-link">
                  <div className="company-role">
                    <img
                      src={each.companyLogoUrl}
                      alt="company logo"
                      className="company-logo"
                    />
                    <div>
                      <h1>{each.title}</h1>
                      <div className="company-role">
                        <FaStar className="star-logo" />
                        <p className="rating">{each.rating}</p>
                      </div>
                    </div>
                  </div>
                  <div className="align-job-salary">
                    <div className="company-role">
                      <ImLocation className="location-logo" />
                      <p>{each.location}</p>
                      <BsBriefcaseFill />
                      <p>{each.employmentType}</p>
                    </div>
                    <p>{each.packagePerAnnum}</p>
                  </div>
                  <hr />
                  <h1>Description</h1>
                  <p>{each.jobDescription}</p>
                </Link>
              </li>
            ))}
          </ul>
        )
      case apiStatusConstants.inProgress:
        return (
          <div className="loader-container" data-testid="loader">
            <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
          </div>
        )
      case apiStatusConstants.failure:
        return (
          <div className="failure-view">
            <img
              src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
              alt="failure view"
            />
            <h1>Oops! Something Went Wrong</h1>
            <p>We cannot seem to find the page you are looking for</p>
            <button type="button" onClick={this.getJobsData}>
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  renderProfileSection = () => {
    const {userProfileData, profileApiStatus} = this.state
    const {profileName, profileImageUrl, shortBio} = userProfileData

    switch (profileApiStatus) {
      case apiStatusConstants.success:
        return (
          <div className="profile-container">
            <img src={profileImageUrl} alt="profile" className="profile-img" />
            <h1 className="profile-name">{profileName}</h1>
            <p className="bio">{shortBio}</p>
          </div>
        )
      case apiStatusConstants.failure:
        return (
          <button type="button" onClick={this.getProfileData}>
            Retry
          </button>
        )
      case apiStatusConstants.inProgress:
        return (
          <div className="loader-container" data-testid="loader">
            <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
          </div>
        )
      default:
        return null
    }
  }

  render() {
    const {searchInput} = this.state
    return (
      <div>
        <Header />
        <div className="job-bg">
          <div className="container-1">
            {this.renderProfileSection()}
            <hr />
            <h1 className="salary-text">Type of Employment</h1>
            <ul className="enviornment-container">
              {jobType.map(each => (
                <li key={each.id} className="each-input">
                  <input
                    type="checkbox"
                    value={each.value}
                    id={`type-${each.id}`}
                    onChange={this.onChangeJobType}
                    className="check-box"
                  />
                  <label htmlFor={`type-${each.id}`}>{each.name}</label>
                </li>
              ))}
            </ul>
            <hr />
            <h1 className="salary-text">Salary Range</h1>
            <ul className="enviornment-container">
              {salaryPackage.map(each => (
                <li key={each.id} className="each-input">
                  <input
                    type="radio"
                    name="salary"
                    value={each.salary}
                    id={`salary-${each.id}`}
                    onChange={this.onSalaryChange}
                    className="radio"
                  />
                  <label htmlFor={`salary-${each.id}`}>{each.details}</label>
                </li>
              ))}
            </ul>
          </div>

          <div className="container-2">
            <div className="search-container">
              <input
                type="search"
                placeholder="Search"
                value={searchInput}
                onChange={this.onChangeSearchInput}
                onKeyDown={this.onSearchKeyDown}
                className="search-input"
              />
              <button
                type="button"
                className="search-button"
                data-testid="searchButton"
                onClick={this.getJobsData} // ✅ fixes Test 76
              >
                <BsSearch className="search-icon" />
              </button>
            </div>
            {this.renderJobData()}
          </div>
        </div>
      </div>
    )
  }
}

export default Job
