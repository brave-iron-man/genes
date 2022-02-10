import React, { Component } from "react";
import { Tabs, Table, Pagination, ConfigProvider, Modal } from "antd";
import { IconFontSymbol, IconFont } from "../../common/IconFontComponent";
import zhCN from "antd/es/locale/zh_CN";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");
const yunbeiImg1 = require("../../../image/sign_in.png");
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
    this.state = {
      visible: true
    };
  }

  handleOk = e => {
    this.setState({
      visible: false
    });
  };

  handleCancel = e => {
    this.setState({
      visible: false
    });
  };

  render() {
    const modalTitle = (
      <div className="top-title">
        <span>
          <IconFontSymbol
            icon="icon-left_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
        <span>签到得云贝</span>
        <span>
          <IconFontSymbol
            icon="icon-right_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
      </div>
    );

    return (
      <div className="yunbei-container">
        <Modal
          title={modalTitle}
          visible={this.state.visible}
          onOk={this.handleOk}
          onCancel={this.handleCancel}
          footer={null}
          width={760}
          wrapClassName="yunbei-modal-container"
        >
          <div className="modal-content-container">
            <div className="top-container">
              <div className="tips">
                <div>签到成功！恭喜获得10个云贝</div>
                <div>
                  <span>我的云贝</span>
                  <span>400</span>
                </div>
              </div>
              <div className="image-container">
                <div className="all-image">
                  <div className="old">+5</div>
                  <div>
                    <img src={yunbeiImg1} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div className="old">第一天</div>
                </div>
                <div className="all-image">
                  <div className="old">+5</div>
                  <div>
                    <img src={yunbeiImg1} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div className="old">第二天</div>
                </div>
                <div className="all-image">
                  <div className="old">+5</div>
                  <div>
                    <img src={yunbeiImg1} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div className="old">第三天</div>
                </div>
                <div className="all-image">
                  <div>+5</div>
                  <div>
                    <img src={yunbeiImg} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div>第四天</div>
                </div>
                <div className="all-image">
                  <div className="red">+15</div>
                  <div>
                    <img src={yunbeiImg} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div>第五天</div>
                </div>
                <div className="all-image">
                  <div>+5</div>
                  <div>
                    <img src={yunbeiImg} />
                    <span className="arrow_right"></span>
                    <span className="arrow_right right"></span>
                  </div>
                  <div>第六天</div>
                </div>
                <div className="all-image">
                  <div className="red">+25</div>
                  <div>
                    <img src={yunbeiImg} />
                  </div>
                  <div>第七天</div>
                </div>
              </div>
            </div>
            <div className="middle-title top-title">
              <span>
                <IconFontSymbol
                  icon="icon-left_decoration"
                  style={{ fontSize: 25 }}
                />
              </span>
              <span>做任务赚云贝</span>
              <span>
                <IconFontSymbol
                  icon="icon-right_decoration"
                  style={{ fontSize: 25 }}
                />
              </span>
            </div>
            <div className="bottom-container">
              <div className="all-task">
                <div className="left-img">
                  <div className="image">
                    <IconFont
                      icon="icon-youxiang"
                      style={{ fontSize: "20px" }}
                    />
                  </div>
                  <div className="image-right">
                    <div>绑定邮箱</div>
                    <div>+10 云贝</div>
                  </div>
                </div>
                <div className="right-button">去绑定</div>
              </div>
              <div className="all-task">
                <div className="left-img">
                  <div className="image old-background">
                    <IconFont
                      icon="icon-wechat_white"
                      style={{ fontSize: "20px" }}
                    />
                  </div>
                  <div className="image-right">
                    <div>绑定微信</div>
                    <div className="old-color">+10 云贝</div>
                  </div>
                </div>
                <div className="old-right-button">已完成</div>
              </div>
              <div className="all-task">
                <div className="left-img">
                  <div className="image">
                    <IconFont icon="icon-invite" style={{ fontSize: "20px" }} />
                  </div>
                  <div className="image-right">
                    <div>邀请好友，多邀多得</div>
                    <div>+10 云贝</div>
                  </div>
                </div>
                <div className="right-button">去绑定</div>
              </div>
            </div>
          </div>
        </Modal>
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
                <Pagination total={50} showSizeChanger showQuickJumper />
              </ConfigProvider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default YunbeiDetail;
