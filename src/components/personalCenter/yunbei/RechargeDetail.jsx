import React, { Component } from "react";
import { Table, Pagination, ConfigProvider } from "antd";
import { handleFetchGet } from "../../../request/request";
import zhCN from "antd/es/locale/zh_CN";
import "../../../style/yunbei.less";
const columns = [
  {
    title: "充值单号",
    dataIndex: "out_trade_no",
    width: 120
  },
  {
    title: "充值数量",
    dataIndex: "product"
  },
  {
    title: "充值金额",
    dataIndex: "receipt_amount"
  },
  {
    title: "支付方式",
    dataIndex: "platform"
  },
  {
    title: "充值时间",
    dataIndex: "gmt_payment"
  }
];

class RechargeDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      page: 1,
      pageSize: 5,
      total: 0,
      dataSource: [],
      loading: false
    };
  }

  pageChange = (page, pageSize) => {
    this.setState(
      {
        page: page,
        pageSize: pageSize
      },
      () => {
        const { page, pageSize } = this.state;
        this.getDataList(page, pageSize);
      }
    );
  };

  componentDidMount() {
    const { page, pageSize } = this.state;
    this.getDataList(page, pageSize);
  }

  getDataList = (page, pageSize) => {
    this.setState({
      loading: true
    });
    handleFetchGet(`membership/recharge/${page}?ps=${pageSize}`).then(res => {
      if (res.data.code == 2000) {
        this.setState({
          total: res.data.total,
          dataSource: res.data.statements,
          loading: false
        });
      }
    });
  };

  render() {
    const { dataSource, loading, total, page, pageSize } = this.state;
    return (
      <div className="yunbei-container">
        <div className="top-title">
          <span>云贝中心</span>
          <span>/充值明细</span>
        </div>
        <div className="list-container">
          <div className="list-detail">
            <Table
              columns={columns}
              dataSource={dataSource}
              pagination={false}
              loading={loading}
            />
            <div className="pagination-container">
              <ConfigProvider locale={zhCN}>
                <Pagination
                  total={total}
                  current={page}
                  pageSize={pageSize}
                  showSizeChanger
                  showQuickJumper
                  pageSizeOptions={["5", "10", "15", "20"]}
                  onChange={this.pageChange}
                  onShowSizeChange={this.pageChange}
                />
              </ConfigProvider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default RechargeDetail;
