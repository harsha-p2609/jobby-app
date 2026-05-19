import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {FaStar} from 'react-icons/fa'
import {BsBriefcaseFill} from 'react-icons/bs'
import {ImLocation} from 'react-icons/im'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    skills: [],
    lifeAtCompany: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {params} = match
    const {id} = params

    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const job = data.job_details

      const updatedJobDetails = {
        companyLogoUrl: job.company_logo_url,
        companyWebsiteUrl: job.company_website_url,
        employmentType: job.employment_type,
        id: job.id,
        jobDescription: job.job_description,
        location: job.location,
        packagePerAnnum: job.package_per_annum,
        rating: job.rating,
        title: job.title,
      }

      const updatedSkills = job.skills.map(each => ({
        imageUrl: each.image_url,
        name: each.name,
      }))

      const updatedLifeAtCompany = {
        description: job.life_at_company.description,
        imageUrl: job.life_at_company.image_url,
      }

      const updatedSimilarJobs = data.similar_jobs.map(each => ({
        id: each.id,
        title: each.title,
        rating: each.rating,
        location: each.location,
        employmentType: each.employment_type,
        companyLogoUrl: each.company_logo_url,
        jobDescription: each.job_description,
      }))

      this.setState({
        jobDetails: updatedJobDetails,
        skills: updatedSkills,
        lifeAtCompany: updatedLifeAtCompany,
        similarJobs: updatedSimilarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  onRetry = () => {
    this.getJobDetails()
  }

  renderFailureView = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-img"
      />
      <h1 className="failure-heading">Oops! Something Went Wrong</h1>
      <p className="failure-text">
        We cannot seem to find the page you are looking for.
      </p>
      <button type="button" className="retry-btn" onClick={this.onRetry}>
        Retry
      </button>
    </div>
  )

  renderJobItemDetails = () => {
    const {jobDetails, skills, lifeAtCompany, similarJobs} = this.state
    const {
      companyLogoUrl,
      title,
      rating,
      location,
      employmentType,
      packagePerAnnum,
      jobDescription,
      companyWebsiteUrl,
    } = jobDetails

    return (
      <>
        <Header />
        <div className="job-item-bg">
          <div className="job-item-card">
            <div className="job-header">
              <img
                src={companyLogoUrl}
                alt="job details company logo"
                className="company-logo"
              />
              <div>
                <h1 className="job-title">{title}</h1>
                <p className="job-rating">⭐ {rating}</p>
              </div>
            </div>

            <div className="job-info">
              <div className="job-meta">
                <div>
                  <ImLocation className="location-logo" />
                </div>
                <p>{location}</p>
                <div>
                  <BsBriefcaseFill />
                </div>
                <p>{employmentType}</p>
              </div>
              <p className="package">{packagePerAnnum}</p>
            </div>

            <hr className="divider" />

            <div className="description-section">
              <div className="desc-header">
                <h1 className="section-heading">Description</h1>
                <a
                  href={companyWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="visit-link"
                >
                  Visit ↗
                </a>
              </div>
              <p className="desc-text">{jobDescription}</p>
            </div>

            <div className="skills-section">
              <h1 className="section-heading">Skills</h1>
              <ul className="skills-list">
                {skills.map(each => (
                  <li key={each.name} className="skill-item">
                    <img
                      src={each.imageUrl}
                      alt={each.name}
                      className="skill-icon"
                    />
                    <p>{each.name}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="life-section">
              <h1 className="section-heading">Life at Company</h1>
              <div className="life-content">
                <p className="life-desc">{lifeAtCompany.description}</p>
                <img
                  src={lifeAtCompany.imageUrl}
                  alt="life at company"
                  className="life-img"
                />
              </div>
            </div>
          </div>

          <h1 className="similar-heading">Similar Jobs</h1>
          <ul className="similar-jobs-list">
            {similarJobs.map(each => (
              <li key={each.id} className="similar-card">
                <div className="company-role">
                  <img
                    src={each.companyLogoUrl}
                    alt="similar job company logo"
                    className="similar-logo"
                  />
                  <div>
                    <h1 className="similar-title">{each.title}</h1>
                    <p>⭐ {each.rating}</p>
                  </div>
                </div>
                <h2 className="similar-desc-head">Description</h2>
                <p className="similar-desc">{each.jobDescription}</p>
                <div className="similar-meta">
                  <div>
                    <ImLocation className="location-logo" />
                  </div>
                  <p>{each.location}</p>
                  <div>
                    <BsBriefcaseFill />
                  </div>
                  <p>{each.employmentType}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </>
    )
  }

  render() {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderJobItemDetails()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }
}

export default JobItemDetails
