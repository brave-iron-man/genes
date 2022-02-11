import React, { Component } from "react";
import { Tabs, Table, Pagination, ConfigProvider } from "antd";
import SigninModal from "./SigninModal";
import zhCN from "antd/es/locale/zh_CN";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");
const { TabPane } = Tabs;
const columns = [
  {
    title: "变更来源",
    dataIndex: "source",
    key: "source",
    width: "33%"
  },
  {
    title: "变更数量",
    dataIndex: "count",
    key: "count",
    width: "33%",
    render: (text, record) => (
      <div>
        {record.type == "+" ? (
          <span style={{ color: "#FD002A" }}>+{text}</span>
        ) : (
          <span style={{ color: "#29B18B" }}>-{text}</span>
        )}
      </div>
    )
  },
  {
    title: "变更时间",
    dataIndex: "time",
    key: "time",
    width: "33%"
  }
];
const data1 = [
  {
    key: "1",
    source: "新用户赠送",
    count: 100,
    type: "+",
    time: "2022/02/10 14:30:40"
  },
  {
    key: "2",
    source: "绘图",
    count: 10,
    type: "-",
    time: "2022/02/10 14:30:40"
  },
  {
    key: "3",
    source: "签到",
    count: 10,
    type: "+",
    time: "2022/02/10 14:30:40"
  }
];
const data2 = [
  {
    key: "1",
    source: "新用户赠送",
    count: 100,
    type: "+",
    time: "2022/02/10 14:30:40"
  },
  {
    key: "3",
    source: "签到",
    count: 10,
    type: "+",
    time: "2022/02/10 14:30:40"
  }
];
const data3 = [
  {
    key: "2",
    source: "绘图",
    count: 10,
    type: "-",
    time: "2022/02/10 14:30:40"
  }
];

class YunbeiDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <div className="yunbei-container">
        <SigninModal />
        <div className="top-title">
          <span>云贝中心</span>
          <span>/云贝明细</span>
        </div>
        <div className="list-container">
          <div className="yunbei-tip">
            <div className="left-image">
              <img src={yunbeiImg} />
            </div>
            <div className="count">
              <div>我的云贝</div>
              <div>
                <span>400</span>
                <span>个</span>
              </div>
            </div>
          </div>
          <div className="list-detail">
            <Tabs defaultActiveKey="1">
              <TabPane tab="全部明细" key="1">
                <Table
                  columns={columns}
                  dataSource={data1}
                  pagination={false}
                />
              </TabPane>
              <TabPane tab="收入明细" key="2">
                <Table
                  columns={columns}
                  dataSource={data2}
                  pagination={false}
                />
              </TabPane>
              <TabPane tab="支出明细" key="3">
                <Table
                  columns={columns}
                  dataSource={data3}
                  pagination={false}
                />
              </TabPane>
            </Tabs>
            <div className="pagination-container">
              <ConfigProvider locale={zhCN}>
                <Pagination total={10} showSizeChanger showQuickJumper />
              </ConfigProvider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default YunbeiDetail;
