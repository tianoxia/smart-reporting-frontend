function showPleaseWait() {
	var modalLoading = '<div class="modal" id="pleaseWaitDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
        <div class="modal-dialog">\
            <div class="modal-content" style="margin-top:200px;">\
                <div class="modal-header">\
                    <h4 class="modal-title">Please wait...</h4>\
                </div>\
                <div class="modal-body">\
                    <div class="progress">\
                      <div class="progress-bar progress-bar-success progress-bar-striped active" role="progressbar"\
                      aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" style="width:100%; height: 40px">\
                      </div>\
                    </div>\
                </div>\
            </div>\
        </div>\
    </div>';
	$(document.body).append(modalLoading);
	$("#pleaseWaitDialog").modal("show");
}

function hidePleaseWait() {
	$("#pleaseWaitDialog").modal("hide");
}

var bindDatePicker = function () {
	$(".date").datetimepicker({
		format: 'YYYY-MM-DD',
		pickTime: false,
		icons: {
			time: "fa fa-clock-o",
			date: "fa fa-calendar",
			up: "fa fa-arrow-up",
			down: "fa fa-arrow-down"
		}
	}).find('input:first').on("blur", function () {
		// check if the date is correct. We can accept dd-mm-yyyy and yyyy-mm-dd
		var date = parseDate($(this).val());

		if (!isValidDate(date) && date !== '') { // allow empty date input
			date = moment().format('YYYY-MM-DD');
		}
		$(this).val(date);
	});
};

var bindDateTimePicker = function () {
	$(".date").datetimepicker({
		format: 'YYYY-MM-DD h:mm a',
		pickTime: false,
		icons: {
			time: "fa fa-clock-o",
			date: "fa fa-calendar",
			up: "fa fa-arrow-up",
			down: "fa fa-arrow-down"
		}
	}).on('dp.hide', function () {
		$(this).closest("div.input-group").find('input').focus();
	})
	.find('input:first').on("blur", function () {
		// check if the date is correct. We can accept dd-mm-yyyy and yyyy-mm-dd
		var date = parseDate($(this).val());

		if (!isValidDate(date) && date !== '') { // allow empty date input
			date = moment().format('YYYY-MM-DD h:mm a');
		}
		$(this).val(date);		
	});
};

var isValidDate = function (value, format) {
	format = format || false;
	// lets parse the date to the best of our knowledge
	if (format) {
		value = parseDate(value);
	}
	var timestamp = moment(value, 'YYYY-MM-DD h:mm a');
	return isNaN(timestamp) === false;
};

var parseDate = function (value) {
	var m = value.match(/^(\d{1,2})(\/|-)?(\d{1,2})(\/|-)?(\d{4})$/);
	if (m)
		value = m[5] + '-' + ("00" + m[3]).slice(-2) + '-' + ("00" + m[1]).slice(-2);
	return value;
};
var validateDates = function (fromdate_input, todate_input) {
	var todate = moment(todate_input, 'YYYY-MM-DD h:mm a');
	var fromdate = moment(fromdate_input, 'YYYY-MM-DD h:mm a');
	if (fromdate_input !== undefined && todate_input !== undefined && todate < fromdate) {
		return false;
	}
	return true;
};