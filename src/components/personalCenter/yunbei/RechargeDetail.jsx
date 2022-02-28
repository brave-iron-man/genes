import React, { Component } from "react";
import { Table, Pagination, ConfigProvider, Checkbox } from "antd";
import zhCN from "antd/es/locale/zh_CN";
import "../../../style/yunbei.less";
const columns = [
  {
    title: "充值单号",
    dataIndex: "orderId",
    key: ""
  },
  {
    title: "充值数量",
    dataIndex: "count",
    key: ""
  },
  {
    title: "充值金额",
    dataIndex: "charge",
    key: ""
  },
  {
    title: "支付方式",
    dataIndex: "payFor",
    key: ""
  },
  {
    title: "充值时间",
    dataIndex: "payTime",
    key: ""
  },
  {
    title: "操作",
    dataIndex: "oper",
    key: "",
    render: () => (
      <span>
        <a>删除</a>
      </span>
    )
  }
];
const data = [
  {
    key: "1",
    orderId: "abc123456",
    count: "+500",
    charge: "￥50",
    payFor: "微信支付",
    payTime: "2022/02/24 12:00:12"
  },
  {
    key: "2",
    orderId: "abc123456",
    count: "+500",
    charge: "￥50",
    payFor: "微信支付",
    payTime: "2022/02/24 12:00:12"
  },
  {
    key: "3",
    orderId: "abc123456",
    count: "+500",
    charge: "￥50",
    payFor: "微信支付",
    payTime: "2022/02/24 12:00:12"
  }
];

class RechargeDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: []
    };
  }

  onSelectChange = selectedRowKeys => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  render() {
    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <div className="yunbei-container">
        <div className="top-title">
          <span>云贝中心</span>
          <span>/充值明细</span>
        </div>
        <div className="list-container">
          <div className="list-detail">
            <Table
              rowSelection={rowSelection}
              columns={columns}
              dataSource={data}
              pagination={false}
            />
            <div className="bottom-container">
              <div className="left-delete">
                <Checkbox
                // className="delete-item1"
                // indeterminate={
                //   this.state.data.length !==
                //     this.state.selectedRowKeys.length &&
                //   this.state.selectedRowKeys.length !== 0
                // }
                // checked={
                //   this.state.data.length === this.state.selectedRowKeys.length
                // }
                // onChange={this.checkedFn}
                >
                  删除
                </Checkbox>
              </div>

              <div className="pagination-container">
                <ConfigProvider locale={zhCN}>
                  <Pagination total={10} showSizeChanger showQuickJumper />
                </ConfigProvider>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default RechargeDetail;
