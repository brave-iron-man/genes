import React from "react";
import { Table, ConfigProvider } from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "../../../style/tableComponent";

class TableComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    const tableContainer = document.querySelector("#table-container");
    if (tableContainer !== null) {
      tableContainer.addEventListener("scroll", this.scrollHandle);
    }
    const tableContainerfirst = document.querySelector("#table-containerfirst");
    if (tableContainerfirst !== null) {
      tableContainerfirst.addEventListener("scroll", this.scrollHandle);
    }
    const tableContainersecond = document.querySelector(
      "#table-containersecond"
    );
    if (tableContainersecond !== null) {
      tableContainersecond.addEventListener("scroll", this.scrollHandle);
    }
  }

  scrollHandle() {
    const scrollTop = this.scrollTop;
    this.querySelector("thead").style.transform = `translateY(${scrollTop}px)`;
  }

  static getDerivedStateFromProps() {
    const tableContainer = document.querySelector("#table-container");
    const tableContainerfirst = document.querySelector("#table-containerfirst");
    const tableContainersecond = document.querySelector(
      "#table-containersecond"
    );
    if (tableContainer !== null) {
      tableContainer.querySelector("thead").style.transform = "translateY(0px)";
      tableContainer.scrollTop = "0px";
    }
    if (tableContainerfirst !== null) {
      tableContainerfirst.querySelector("thead").style.transform =
        "translateY(0px)";
      tableContainerfirst.scrollTop = "0px";
    }
    if (tableContainersecond !== null) {
      tableContainersecond.querySelector("thead").style.transform =
        "translateY(0px)";
      tableContainersecond.scrollTop = "0px";
    }
    return null;
  }

  onChange = () => {
    this.setState({
      scrollTop: true
    });
  };

  render() {
    const { columns, dataSource, querySelector, loading, pageSizeOptions } =
      this.props;
    return (
      <div className="table-paginaion-container">
        <ConfigProvider locale={locale}>
          <div
            className={`table-container ${
              columns.length !== 0 ? "table-container-border-false" : ""
            }`}
            id={`table-container${querySelector ? querySelector : ""}`}
          >
            <Table
              bordered={true}
              columns={columns}
              dataSource={dataSource}
              rowKey={(record, index) => `tableKey${index}`}
              loading={loading}
              onChange={this.onChange}
              pagination={{
                size: "small",
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: pageSizeOptions
                  ? ["10", "20", "30", "40", "100", "150", "200"]
                  : ["10", "20", "30", "40"],
                showTotal: total => {
                  return `共 ${total} 条`;
                }
              }}
            />
          </div>
        </ConfigProvider>
      </div>
    );
  }
}

export default TableComponent;
