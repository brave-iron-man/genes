import React, { Component } from "react";
import "../../../style/mail";

export default class Mail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: [],
      sortedInfo: null
    };
    this.onSelectChange = this.onSelectChange.bind(this);
    this.sortFn = this.sortFn.bind(this);
  }

  onSelectChange(selectedRowKeys, pagination, sorter) {
    this.setState({
      selectedRowKeys,
      sortedInfo: sorter
    });
  }

  sortFn() {}
  render() {
    const data = [];
    for (let i = 0; i < 40; i++) {
      data.push({
        key: i,
        name: `Edward King ${i}`,
        age: 32,
        address: `London, Park Lane no. ${i}`
      });
    }
    // let { sortedInfo, selectedRowKeys } = this.state;
    // sortedInfo = sortedInfo || {};

    // const rowSelection = {
    //   selectedRowKeys,
    //   onChange: this.onSelectChange
    // };
    // const columns = [
    //   {
    //     title: "Name",
    //     dataIndex: "name",
    //     sorter: true
    //   },
    //   {
    //     title: "Age",
    //     dataIndex: "age",
    //     sorter: true
    //   },
    //   {
    //     title: "Address",
    //     dataIndex: "address",
    //     sorter: true
    //   }
    // ];

    return (
      <div className="message-center">
        <div className="title">
          <div className="title-item1">
            <span className="title-granson1">消息中心</span>
            <span className="title-granson2">/</span>
            <span className="title-granson3">站内信</span>
          </div>
          <div className="title-item2">
            <img
              alt=""
              src={require("../../../image/search_icon.png")}
              className="search-icon"
            />
            <input type="text" placeholder="搜索" className="search" />
          </div>
        </div>
        <div className="content">
          <div className="nodata">
            <img
              alt=""
              src={require("../../../image/nomail.png")}
              className="nodata-img"
            />
            <div className="nodata-txt">暂无任何消息</div>
          </div>
        </div>
        {/* <Table rowSelection={rowSelection} sortOrder="ascend" columns={columns}  dataSource={data} /> */}
      </div>
    );
  }
}
