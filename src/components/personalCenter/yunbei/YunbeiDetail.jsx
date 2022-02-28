import React, { Component } from "react";
import { Table, Pagination, ConfigProvider, DatePicker, Icon } from "antd";
import { handleFetchGet } from "../../../request/request";
import zhCN from "antd/es/locale/zh_CN";
import "../../../style/yunbei.less";
import moment from "moment";
import "moment/locale/zh-cn";
moment.locale("zh-cn");

const { RangePicker } = DatePicker;
const yunbeiImg = require("../../../image/not_signed.png");

class YunbeiDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: [],
      date: ["", ""],
      mode: ["month", "month"],
      user_yunbei: 0,
      page: 1,
      pageSize: 5,
      total: 0,
      s: "all",
      yb_list: []
    };
  }

  handlePanelChange = (value, mode) => {
    this.setState(
      {
        value,
        mode: [
          mode[0] === "date" ? "month" : mode[0],
          mode[1] === "date" ? "month" : mode[1]
        ]
      },
      () => {
        let start_year = new Date(moment(this.state.value[0])).getFullYear(),
          start_month =
            new Date(moment(this.state.value[0])).getMonth() + 1 >= 10
              ? new Date(moment(this.state.value[0])).getMonth() + 1
              : "0" + (new Date(moment(this.state.value[0])).getMonth() + 1);

        let end_year = new Date(moment(this.state.value[1])).getFullYear(),
          end_month =
            new Date(moment(this.state.value[1])).getMonth() + 1 >= 10
              ? new Date(moment(this.state.value[1])).getMonth() + 1
              : "0" + (new Date(moment(this.state.value[1])).getMonth() + 1);

        let start_date = start_year + "-" + start_month,
          end_date = end_year + "-" + end_month;
        this.setState({
          date: [start_date, end_date]
        });
        let url = `user/yb_record/${this.state.page}?ps=${
          this.state.pageSize
        }&r=${start_date + "," + end_date}${
          this.state.s == "all" ? "" : "&s=" + this.state.s
        }`;
        this.getDataList(url);
      }
    );
  };

  handleChange = value => {
    this.setState({ value, date: ["", ""] });
    let url = `user/yb_record/${this.state.page}?ps=${this.state.pageSize}${
      this.state.s == "all" ? "" : "&s=" + this.state.s
    }`;
    this.getDataList(url);
  };

  selectClick = (value, clearFilters) => {
    clearFilters();
    this.setState(
      {
        s: value
      },
      () => {
        const { date } = this.state;
        let url = `user/yb_record/${this.state.page}?ps=${this.state.pageSize}${
          date[0] == "" ? "" : "&r=" + date[0] + "," + date[1]
        }${this.state.s == "all" ? "" : "&s=" + this.state.s}`;
        this.getDataList(url);
      }
    );
  };

  pageChange = (page, pageSize) => {
    this.setState(
      {
        page: page,
        pageSize: pageSize
      },
      () => {
        const { date, s } = this.state;
        let url = `user/yb_record/${this.state.page}&ps=${this.state.pageSize}${
          date[0] == "" ? "" : "&r=" + date[0] + "," + date[1]
        }${s == "all" ? "" : "&s=" + s}`;
        this.getDataList(url);
      }
    );
  };

  componentDidMount() {
    handleFetchGet("user/userindex/").then(res => {
      if (res.data.code == 2000) {
        this.setState({
          user_yunbei: res.data.user_yunbei
        });
      }
    });
    let url = `user/yb_record/${this.state.page}&ps=${this.state.pageSize}`;
    this.getDataList(url);
  }

  getDataList = url => {
    handleFetchGet(url).then(res => {
      if (res.data.code == 2000) {
        let yb_list = res.data.yb_list;
        yb_list.forEach((item, index) => {
          item.key = index;
        });
        this.setState({
          total: res.data.total,
          yb_list: yb_list
        });
      }
    });
  };

  render() {
    const columns = [
      {
        title: "变更来源",
        dataIndex: "type",
        key: "type",
        width: "33%"
      },
      {
        title: "变更数量",
        dataIndex: "num",
        key: "num",
        width: "33%",
        render: (text, record) => (
          <div>
            {record.num.indexOf("+") != -1 ? (
              <span style={{ color: "#FD002A" }}>{text}</span>
            ) : (
              <span style={{ color: "#29B18B" }}>{text}</span>
            )}
          </div>
        ),
        filterIcon: () => <Icon type="down" />,
        filterDropdown: ({ clearFilters }) => (
          <div className="new-table-filter-dropdown">
            <div
              onClick={() => {
                this.selectClick("all", clearFilters);
              }}
            >
              全部
            </div>
            <div
              onClick={() => {
                this.selectClick("income", clearFilters);
              }}
            >
              收入
            </div>
            <div
              onClick={() => {
                this.selectClick("expenditure", clearFilters);
              }}
            >
              支出
            </div>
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
    return (
      <div className="yunbei-container">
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
                <span>{this.state.user_yunbei}</span>
                <span>个</span>
              </div>
            </div>
          </div>
          <div className="list-detail">
            <div className="top-range-container">
              <span style={{ marginRight: "10px" }}>时间范围</span>
              <RangePicker
                placeholder={["开始月份", "结束月份"]}
                format="YYYY-MM"
                value={this.state.value}
                mode={this.state.mode}
                onChange={this.handleChange}
                onPanelChange={this.handlePanelChange}
                style={{ width: "260px" }}
              />
            </div>
            <Table
              columns={columns}
              dataSource={this.state.yb_list}
              pagination={false}
            />
            <div className="pagination-container">
              <ConfigProvider locale={zhCN}>
                <Pagination
                  total={this.state.total}
                  current={this.state.page}
                  pageSize={this.state.pageSize}
                  pageSizeOptions={["5", "10", "15", "20"]}
                  showSizeChanger
                  showQuickJumper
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

export default YunbeiDetail;
