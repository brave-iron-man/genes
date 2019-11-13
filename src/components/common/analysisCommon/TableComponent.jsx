/* eslint-disable no-restricted-globals */
import React from "react";
import { Table, Pagination, ConfigProvider } from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import "../../../style/tableComponent";

class TableComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  onPaginationChange = (current, pageSize) => {
    this.props.onTableChange(current, pageSize);
  };

  onShowSizeChange = (current, pageSize) => {
    this.props.onTableChange(current, pageSize);
  };

  render() {
    const { current, pageSize, total } = this.props;
    return (
      <div className="table-paginaion-container">
        <div className="table-container">
          <ConfigProvider locale={locale}>
            <Table
              bordered={true}
              pagination={false}
              columns={this.props.columns}
              dataSource={this.props.dataSource}
              rowKey={(record, index) => `tableKey${index}`}
            />
          </ConfigProvider>
        </div>

        <div className="pagination-content">
          <ConfigProvider locale={locale}>
            <Pagination
              onChange={this.onPaginationChange}
              current={current}
              pageSize={pageSize}
              onShowSizeChange={this.onShowSizeChange}
              pageSizeOptions={["10", "20", "30", "40"]}
              size="small"
              total={total}
              showTotal={total => `共 ${total} 条`}
              showSizeChanger
              showQuickJumper
            />
          </ConfigProvider>
        </div>
      </div>
    );
  }
}

export default TableComponent;
