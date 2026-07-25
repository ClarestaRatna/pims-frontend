function FormContainer({ title, children }) {
  return (
    <div className="card border-0 h-100 bg-body-secondary shadow-sm">
      <div className="card-header bg-secondary-subtle bg-opacity-25 border-0">
        <h6 className="mb-0 fw-semibold text-secondary">{title}</h6>
      </div>
      <div className="card-body">
        <div className="row">{children}</div>
      </div>
    </div>
  );
}

export default FormContainer;
