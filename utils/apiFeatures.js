/**
 * API Features Utility
 * Handles pagination, search, filtering, and sorting for MongoDB queries
 */

class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  // Search functionality
  search() {
    if (this.queryString.search) {
      const searchTerm = this.queryString.search;
      
      // Text search on indexed fields
      this.query = this.query.find({
        $text: { $search: searchTerm }
      });
    }
    return this;
  }

  // Advanced search for employees
  searchEmployees() {
    if (this.queryString.search) {
      const searchTerm = this.queryString.search;
      
      this.query = this.query.find({
        $or: [
          { firstName: { $regex: searchTerm, $options: 'i' } },
          { lastName: { $regex: searchTerm, $options: 'i' } },
          { email: { $regex: searchTerm, $options: 'i' } },
          { jobTitle: { $regex: searchTerm, $options: 'i' } }
        ]
      });
    }
    return this;
  }

  // Filter functionality
  filter() {
    const queryObj = { ...this.queryString };
    
    // Exclude fields that are not for filtering
    const excludedFields = ['page', 'limit', 'sort', 'fields', 'search'];
    excludedFields.forEach(field => delete queryObj[field]);

    // Advanced filtering (gte, gt, lte, lt)
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  // Filter by department
  filterByDepartment() {
    if (this.queryString.department) {
      this.query = this.query.find({ department: this.queryString.department });
    }
    return this;
  }

  // Filter by job title
  filterByJobTitle() {
    if (this.queryString.jobTitle) {
      this.query = this.query.find({ 
        jobTitle: { $regex: this.queryString.jobTitle, $options: 'i' } 
      });
    }
    return this;
  }

  // Filter by active status
  filterByStatus() {
    if (this.queryString.isActive !== undefined) {
      this.query = this.query.find({ 
        isActive: this.queryString.isActive === 'true' 
      });
    }
    return this;
  }

  // Sort functionality
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      // Default sort by createdAt descending
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  // Field limiting
  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  // Pagination
  paginate() {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || 10;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    
    this.pagination = {
      page,
      limit,
      skip
    };

    return this;
  }

  // Get pagination info
  async getPaginationInfo(model, filter = {}) {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || 10;
    
    const total = await model.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    return {
      currentPage: page,
      totalPages,
      totalRecords: total,
      recordsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };
  }
}

module.exports = APIFeatures;
