import React, { useState } from "react";
import {
  Select,
  Input,
  DatePicker,
  Checkbox,
  Dropdown,
  Menu,
  Icon,
  ConfigProvider
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { IconFont } from "../../components/common/IconFontComponent";
const { Option } = Select;
const { Search } = Input;
const { RangePicker } = DatePicker;
const CheckboxGroup = Checkbox.Group;
const style = {
  container: {
    display: "flex",
    alignItems: "center"
  },
  dateTitle: {
    fontSize: 12,
    color: "rgba(0,0,0,0.40)",
    fontFamily: "PingFang SC"
  },
  date: {
    width: 220,
    height: 32,
    minWidth: 220
  },
  select: {
    width: 180,
    height: 32,
    minWidth: 180
  },
  search: {
    width: 228,
    minWidth: 228,
    height: 32
  },
  btn: {
    width: 45,
    height: 32,
    background: "#f0f0f0",
    borderTadius: 2,
    lineHeight: "32px",
    textAlign: "center",
    cursor: "pointer"
  },
  marLeft: {
    marginLeft: 20
  }
};
const columnsFilter = obj => {
  return (
    <Menu>
      <div className="checkbox-container-table-title">
        <div className="checkbox-all-content">
          <Checkbox
            indeterminate={obj.indeterminate}
            onChange={obj.onCheckAllChange}
            checked={obj.checkAll}
            disabled={obj.plainOptions.length ? false : true}
          >
            全选
          </Checkbox>
        </div>
        <div className="checkbox-all-details">
          <CheckboxGroup
            options={obj.plainOptions}
            value={obj.checkedList}
            onChange={obj.onChange}
          />
        </div>
      </div>
    </Menu>
  );
};

const downloadFilter = props => {
  return (
    <Menu>
      <Menu.Item key="0">
        <a>下载xx文件</a>
      </Menu.Item>
    </Menu>
  );
};
const FilterComponent = props => {
  const [indeterminate, setInd] = useState(false);
  const [checkAll, setCheckAll] = useState(false);
  const [plainOptions, setPlain] = useState(["Apple", "Pear", "Orange"]);
  const [checkedList, setCheckedList] = useState([]);
  const selectChange = value => {
    console.log(`selected ${value}`);
  };

  const selectBlur = () => {
    console.log("blur");
  };

  const selectFocus = () => {
    console.log("focus");
  };

  const selectSearch = val => {
    console.log("search:", val);
  };
  const inputSearch = val => {
    console.log(val);
  };

  const onCheckAllChange = e => {
    setInd(false);
    setCheckAll(e.target.checked);
    setCheckedList(e.target.checked ? plainOptions : []);
  };
  const everyChange = checkedList => {
    setCheckedList(checkedList);
    setCheckAll(checkedList.length === plainOptions.length);
    setInd(!!checkedList.length && checkedList.length < plainOptions.length);
  };
  return (
    <div style={style.container}>
      <span style={style.dateTitle}>时间范围</span>
      <ConfigProvider locale={locale}>
        <RangePicker style={{ ...style.date, ...style.marLeft }} />
      </ConfigProvider>
      <Select
        showSearch
        style={{ width: 200 }}
        placeholder="请选择"
        optionFilterProp="children"
        onChange={selectChange}
        onFocus={selectFocus}
        onBlur={selectBlur}
        onSearch={selectSearch}
        filterOption={(input, option) =>
          option.props.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
        }
        style={{ ...style.select, ...style.marLeft }}
      >
        <Option value="jack">Jack</Option>
        <Option value="lucy">Lucy</Option>
        <Option value="tom">Tom</Option>
      </Select>
      <Search
        placeholder="请输入搜索内容"
        enterButton="搜索"
        onSearch={inputSearch}
        prefix={<Icon type="search" style={{ color: "#ccc", fontSize: 18 }} />}
        style={{ ...style.search, ...style.marLeft }}
      />
      <Dropdown
        overlay={() =>
          columnsFilter({
            indeterminate: indeterminate,
            onCheckAllChange: onCheckAllChange,
            checkAll: checkAll,
            plainOptions: plainOptions,
            checkedList: checkedList,
            onChange: everyChange
          })
        }
        placement="bottomCenter"
        // onVisibleChange={this.handleVisibleChange1}
      >
        <div style={{ ...style.btn, ...style.marLeft }}>
          <IconFont
            icon="icon-select"
            style={{ marginRight: "3px", fontSize: "10px" }}
          />
          <Icon type="down" />
        </div>
      </Dropdown>
      <Dropdown
        overlay={downloadFilter}
        placement="bottomCenter"
        // onVisibleChange={this.handleVisibleChange2}
      >
        <div style={{ ...style.btn, ...style.marLeft }}>
          <IconFont icon="icon-download" style={{ fontSize: "10px" }} />
          <Icon type="down" />
        </div>
      </Dropdown>
    </div>
  );
};

export default FilterComponent;
